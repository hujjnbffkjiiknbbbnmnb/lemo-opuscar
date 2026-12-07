-- =====================================================================
--  DRIVEDAR · Valenti · quiz 14e
--  Punti per ogni scheda (non solo sfide), livelli, serie di giorni, classifica della settimana
--  con scelta privacy ("non compaio"), medie degli allievi per la segreteria, feedback, conteggio sponsor.
--  Rieseguibile. Non cancella dati.
-- =====================================================================

-- ------------------------------------------------------------ scelte privacy
alter table public.dd_qp add column if not exists show_board boolean not null default true;     -- compare in classifica (solo soprannome)
alter table public.dd_qp add column if not exists share_school boolean not null default true;   -- la segreteria vede i risultati (solo se allievo confermato)

-- ------------------------------------------------------------ punti di ogni scheda
create table if not exists public.dd_qxp(
  id bigint generated always as identity primary key,
  qp uuid not null references public.dd_qp(id) on delete cascade,
  kind text not null check (kind in ('exam','topic','err','mine')),
  lic text not null default 'B' check (lic in ('B','AM','CM','CP','C')),
  n int not null check (n between 1 and 70),
  errors int not null check (errors >= 0),
  secs int not null check (secs between 0 and 7200),
  xp int not null check (xp between 0 and 200),
  day date not null default ((now() at time zone 'Europe/Rome')::date),
  created_at timestamptz not null default now(),
  check (errors <= n));
create index if not exists dd_qxp_q on public.dd_qxp(qp, created_at desc);
create index if not exists dd_qxp_d on public.dd_qxp(day);
alter table public.dd_qxp enable row level security;

-- ------------------------------------------------------------ funzioni di servizio (non esposte)
create or replace function public.dd_rome_today() returns date language sql stable as $$ select (now() at time zone 'Europe/Rome')::date $$;
-- inizio della settimana (lunedì, ora di Roma); p_off = 0 questa, -1 scorsa, 1 prossima
create or replace function public.dd_qweek(p_off int) returns timestamptz language sql stable as $$
  select (date_trunc('week', now() at time zone 'Europe/Rome') + p_off * interval '7 days') at time zone 'Europe/Rome'
$$;
-- livello da 1 a 10 in base ai punti totali (stesse soglie dell'app)
create or replace function public.dd_qlevel(p_xp bigint) returns int language sql immutable as $$
  select count(*)::int from unnest(array[0,100,250,500,900,1500,2400,3800,6000,9500]) t where p_xp >= t
$$;
-- righe di punti: schede, sfide contro ragazzi veri (max 100 al giorno), -10 per ogni parolaccia
create or replace function public.dd_qxp_rows(p_from timestamptz, p_to timestamptz, p_q uuid default null)
returns table(uid uuid, v bigint) language sql stable security definer set search_path = public as $$
  select qp, xp::bigint from public.dd_qxp where created_at >= p_from and created_at < p_to and (p_q is null or qp = p_q)
  union all
  select qp, least(sum(least(score, 10)), 100)::bigint from public.dd_ch_play
    where qp is not null and bot = false and created_at >= p_from and created_at < p_to and (p_q is null or qp = p_q)
    group by qp, (created_at at time zone 'Europe/Rome')::date
  union all
  select qp, -10::bigint from public.dd_qstrike where created_at >= p_from and created_at < p_to and (p_q is null or qp = p_q)
$$;
create or replace function public.dd_qxp_total(p_q uuid) returns bigint language sql stable security definer set search_path = public as $$
  select coalesce(sum(v), 0)::bigint from public.dd_qxp_rows('-infinity'::timestamptz, 'infinity'::timestamptz, p_q)
$$;
-- giorni di fila con almeno una scheda (vale se l'ultima è di oggi o di ieri)
create or replace function public.dd_qstreak(p_q uuid) returns int language sql stable security definer set search_path = public as $$
  with d as (select distinct day from public.dd_qxp where qp = p_q),
       s as (select day, day - (row_number() over (order by day))::int g from d),
       l as (select g, day from s order by day desc limit 1)
  select case when (select day from l) >= public.dd_rome_today() - 1 then (select count(*)::int from s where g = (select g from l)) else 0 end
$$;

-- ------------------------------------------------------------ registra una scheda e dà i punti
-- punti = risposte giuste, +5 la prima scheda del giorno, simulazione promossa +10, simulazione senza errori (>= 4 min) +15 in più. Massimo 600 al giorno.
create or replace function public.qp_xp_log(p_tok text, p_kind text, p_lic text, p_n int, p_errors int, p_secs int)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare q uuid := public.dd_qpid(p_tok);
        n int := greatest(1, least(70, coalesce(p_n, 1)));
        e int; s int := greatest(0, least(7200, coalesce(p_secs, 0))); lim int;
        k text := case when p_kind in ('exam','topic','err','mine') then p_kind else 'topic' end;
        l text := case when p_lic in ('AM','CM','CP','C') then p_lic else 'B' end;
        today date := public.dd_rome_today(); cnt int; dayxp int; base int; bonus int := 0; first_ int := 0; gain int;
begin
  if q is null or public.dd_qp_blocked(q) then raise exception 'non autorizzato'; end if;
  e := greatest(0, least(coalesce(p_errors, 0), n));
  if exists(select 1 from public.dd_qxp where qp = q and created_at > now() - interval '20 seconds') then raise exception 'troppo presto'; end if;
  select count(*), coalesce(sum(xp), 0) into cnt, dayxp from public.dd_qxp where qp = q and day = today;
  if cnt >= 14 then raise exception 'per oggi basta, torna domani'; end if;
  if s < n * 2 then   -- meno di 2 secondi a domanda: non vale
    return jsonb_build_object('xp', 0, 'fast', true, 'total', public.dd_qxp_total(q), 'streak', public.dd_qstreak(q));
  end if;
  base := n - e;
  lim := case when l in ('CM','CP') then 7 else 3 end;
  if k = 'exam' and e <= lim then
    bonus := 10; if e = 0 and s >= 240 then bonus := 25; end if;
  end if;
  if cnt = 0 then first_ := 5; end if;
  gain := least(base + bonus + first_, greatest(0, 600 - dayxp), 200);
  insert into public.dd_qxp(qp, kind, lic, n, errors, secs, xp, day) values (q, k, l, n, e, s, gain, today);
  if k = 'exam' then   -- per premio "0 errori" e medie: errori riportati su 30
    insert into public.dd_qexam(qp, errors, secs, lic) values (q, greatest(0, least(30, round(e * 30.0 / n)::int)), least(1500, s), l);
  end if;
  return jsonb_build_object('xp', gain, 'base', base, 'bonus', bonus, 'first', first_,
    'total', public.dd_qxp_total(q), 'streak', public.dd_qstreak(q));
end $$;

-- ------------------------------------------------------------ profilo con le due scelte privacy
drop function if exists public.qp_register(text,text,text,text,boolean);
create or replace function public.qp_register(p_tok text, p_first text, p_last text, p_nick text, p_claim boolean,
                                              p_show boolean default true, p_share boolean default true)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare f text := regexp_replace(trim(p_first), '\s+', ' ', 'g'); l text := regexp_replace(trim(p_last), '\s+', ' ', 'g'); n text := trim(p_nick);
        sid text; member boolean := false; s text;
begin
  if length(coalesce(p_tok,'')) < 20 or length(p_tok) > 80 then raise exception 'codice non valido'; end if;
  if public.dd_qpid(p_tok) is not null then raise exception 'profilo già creato'; end if;
  if f !~ '^[A-Za-zÀ-ÿ'' .-]{2,30}$' or l !~ '^[A-Za-zÀ-ÿ'' .-]{2,30}$' then raise exception 'nome e cognome: solo lettere'; end if;
  if n !~ '^[A-Za-z0-9._-]{3,16}$' then raise exception 'soprannome da 3 a 16 caratteri: lettere, numeri, punto, trattino'; end if;
  if public.dd_profane(n) then raise exception 'scegli un altro soprannome'; end if;
  if (select count(*) from public.dd_qp where created_at > now() - interval '1 hour') >= 300 then raise exception 'troppe iscrizioni, riprova tra un po'; end if;
  select id into sid from public.dd_schools order by created_at limit 1;
  if auth.uid() is not null then
    select exists(select 1 from public.dd_members where user_id = auth.uid() and status = 'ok' and role = 'allievo') into member;
  end if;
  s := case when member then 'ok' when p_claim then 'pending' else 'none' end;
  begin
    insert into public.dd_qp(tok, school_id, first, last, nick, st, nick_at, show_board, share_school)
      values (encode(sha256(convert_to(p_tok, 'UTF8')), 'hex'), sid, f, l, n, s, now() - interval '2 days', coalesce(p_show, true), true);
  exception when unique_violation then raise exception 'soprannome già preso';
  end;
  return jsonb_build_object('nick', n, 'st', s);
end $$;

create or replace function public.qp_settings(p_tok text, p_show boolean, p_share boolean) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare q uuid := public.dd_qpid(p_tok);
begin
  if q is null then raise exception 'prima crea il profilo'; end if;
  update public.dd_qp set show_board = coalesce(p_show, show_board) where id = q;   -- p_share ignorato: la segreteria vede sempre gli allievi confermati
  return (select jsonb_build_object('show', show_board, 'share', share_school) from public.dd_qp where id = q);
end $$;

create or replace function public.qp_me(p_tok text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('nick', nick, 'st', st, 'first', first,
    'banned', (banned or coalesce(banned_until > now(), false)), 'until', banned_until,
    'show', show_board, 'share', share_school,
    'xp', public.dd_qxp_total(id), 'streak', public.dd_qstreak(id),
    'week', (select coalesce(sum(v), 0)::int from public.dd_qxp_rows(public.dd_qweek(0), public.dd_qweek(1), id)))
  from public.dd_qp where id = public.dd_qpid(p_tok)
$$;

-- ------------------------------------------------------------ classifica
-- settimana (punti da lunedì), sempre, giorni di fila, sfide vinte. Chi ha scelto di non comparire non c'è.
create or replace function public.qp_board(p_tok text, p_kind text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare k text := case p_kind when 'punti' then 'settimana' when 'serie' then 'giorni' else p_kind end;
        me_ uuid := public.dd_qpid(p_tok); res jsonb; mine jsonb; prev jsonb; mev numeric; myshow boolean;
        w0 timestamptz := public.dd_qweek(0); w1 timestamptz := public.dd_qweek(1); pw0 timestamptz := public.dd_qweek(-1);
begin
  create temporary table if not exists dd_b_tmp(uid uuid, v numeric) on commit drop;
  delete from dd_b_tmp;
  if k = 'settimana' then
    insert into dd_b_tmp select uid, sum(v) from public.dd_qxp_rows(w0, w1, null) group by uid;
  elsif k = 'sempre' then
    insert into dd_b_tmp select uid, sum(v) from public.dd_qxp_rows('-infinity'::timestamptz, 'infinity'::timestamptz, null) group by uid;
  elsif k = 'giorni' then
    insert into dd_b_tmp select p.id, public.dd_qstreak(p.id) from public.dd_qp p
      where exists(select 1 from public.dd_qxp x where x.qp = p.id and x.day >= public.dd_rome_today() - 1);
  elsif k = 'sfide' then
    insert into dd_b_tmp select w.qp, count(*) from (
      select distinct on (p.ch) p.ch, p.qp, p.created_at from public.dd_ch_play p
      where p.bot = false and (select count(*) from public.dd_ch_play q where q.ch = p.ch and q.bot = false) >= 2 order by p.ch, p.score desc, p.ms asc) w
      where w.qp is not null and w.created_at >= w0 and w.created_at < w1 group by w.qp;
  else raise exception 'classifica sconosciuta'; end if;

  with r as (
    select pl.id, pl.nick, b.v, rank() over (order by b.v desc) rk, (pl.st = 'ok') y
    from dd_b_tmp b join public.dd_qp pl on pl.id = b.uid
    where b.v > 0 and not pl.banned and coalesce(pl.banned_until <= now(), true) and pl.show_board)
  select coalesce(jsonb_agg(jsonb_build_object('nick', nick, 'v', v::int, 'y', y, 'rk', rk, 'lv', public.dd_qlevel(public.dd_qxp_total(id))) order by rk, nick), '[]'::jsonb)
    into res from (select * from r order by rk, nick limit 20) t;

  if me_ is not null then
    select show_board into myshow from public.dd_qp where id = me_;
    select v into mev from dd_b_tmp where uid = me_;
    if not coalesce(myshow, true) then
      mine := jsonb_build_object('hidden', true, 'v', coalesce(mev, 0)::int);
    else
      with r as (
        select pl.id, pl.nick, b.v, rank() over (order by b.v desc) rk
        from dd_b_tmp b join public.dd_qp pl on pl.id = b.uid
        where b.v > 0 and not pl.banned and coalesce(pl.banned_until <= now(), true) and pl.show_board)
      select jsonb_build_object('rk', r.rk, 'v', r.v::int,
          'up', (select jsonb_build_object('nick', u.nick, 'gap', (u.v - r.v)::int + 1) from r u where u.rk < r.rk order by u.rk desc, u.nick limit 1))
        into mine from r where r.id = me_;
    end if;
  end if;

  if k = 'settimana' then
    select jsonb_build_object('nick', pl.nick, 'v', t.v::int) into prev
    from (select uid, sum(v) v from public.dd_qxp_rows(pw0, w0, null) group by uid) t join public.dd_qp pl on pl.id = t.uid
    where t.v > 0 and not pl.banned and pl.show_board order by t.v desc, pl.nick limit 1;
  end if;
  return jsonb_build_object('kind', k, 'top', res, 'me', mine, 'prev', prev, 'ends', extract(epoch from (w1 - now()))::int);
end $$;

-- ------------------------------------------------------------ sfide: chi non compare non apre partite a caso
create or replace function public.qch_new(p_id text, p_seed int, p_tok text, p_nick text, p_score int, p_ms int, p_open boolean default false)
returns void language plpgsql volatile security definer set search_path = public as $$
declare q uuid := public.dd_qpid(p_tok); n text := trim(coalesce(p_nick, '')); vis boolean := true;
begin
  if p_id !~ '^[bmqpc][clts][a-z0-9]{6,10}$' then raise exception 'sfida non valida'; end if;
  if q is not null then
    if public.dd_qp_blocked(q) then raise exception 'non autorizzato'; end if;
    select nick, show_board into n, vis from public.dd_qp where id = q;
  else
    if length(n) not between 2 and 20 or public.dd_profane(n) then raise exception 'scegli un altro soprannome'; end if;
  end if;
  if (select count(*) from public.dd_ch where created_at > now() - interval '1 minute') > 120 then raise exception 'troppe sfide'; end if;
  insert into public.dd_ch(id, seed, open, qp) values (p_id, p_seed, (p_open and q is not null and coalesce(vis, true)), q);
  insert into public.dd_ch_play(ch, nick, school, score, ms, qp) values (p_id, n, null, p_score, p_ms, q);
end $$;

create or replace function public.qch_find(p_tok text, p_lic text, p_fmt text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare q uuid := public.dd_qpid(p_tok); r record;
begin
  if q is null or public.dd_qp_blocked(q) then return null; end if;
  select c.id, c.seed, p.nick, p.score, p.ms, coalesce((select st = 'ok' from public.dd_qp where id = p.qp), false) y into r
  from public.dd_ch c join public.dd_ch_play p on p.ch = c.id
  where c.open and c.qp is not null and c.qp <> q and c.created_at > now() - interval '3 days'
    and left(c.id, 2) = case p_lic when 'AM' then 'm' when 'CM' then 'q' when 'CP' then 'p' when 'C' then 'c' else 'b' end || case when p_fmt in ('c','l','t','s') then p_fmt else 'c' end
    and not exists(select 1 from public.dd_ch_play x where x.ch = c.id and x.qp = q)
    and not public.dd_qp_blocked(c.qp)
    and coalesce((select show_board from public.dd_qp where id = c.qp), true)
  order by random() limit 1;
  if r.id is null then return null; end if;
  return jsonb_build_object('id', r.id, 'seed', r.seed, 'nick', r.nick, 'score', r.score, 'ms', r.ms, 'y', r.y);
end $$;

-- ------------------------------------------------------------ segreteria: medie degli allievi
-- Tutti gli allievi confermati dalla segreteria (anche chi ha nascosto il nome dalla classifica).
create or replace function public.qp_staff_stats() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare sid text; res jsonb;
begin
  select id into sid from public.dd_schools order by created_at limit 1;
  if sid is null or not public.dd_is_manager(sid) then raise exception 'non autorizzato'; end if;
  with st as (select * from public.dd_qp where school_id = sid and st = 'ok' and not banned),
       sh as (select * from st),   -- la segreteria vede sempre tutti gli allievi confermati, anche chi non compare in classifica
       ex as (select e.qp, count(*) n, avg(e.errors) avg_e, min(e.errors) best, count(*) filter (where e.errors <= 3) passed
              from public.dd_qexam e where e.created_at > now() - interval '60 days' and e.qp in (select id from sh) group by e.qp),
       act as (select x.qp, count(*) schede, max(x.created_at) last_at, count(*) filter (where x.day >= public.dd_rome_today() - 6) s7
               from public.dd_qxp x where x.qp in (select id from sh) group by x.qp)
  select jsonb_build_object(
    'school', jsonb_build_object(
      'students', (select count(*) from st), 'sharing', (select count(*) from sh),
      'active7', (select count(*) from act where s7 > 0), 'schede7', (select coalesce(sum(s7), 0) from act),
      'exams', (select coalesce(sum(n), 0) from ex),
      'avg_err', (select round((sum(avg_e * n) / nullif(sum(n), 0))::numeric, 1) from ex),
      'pass_pct', (select round(100.0 * sum(passed) / nullif(sum(n), 0)) from ex)),
    'list', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'first', s.first, 'last', s.last, 'nick', s.nick,
        'xp', public.dd_qxp_total(s.id), 'streak', public.dd_qstreak(s.id), 'schede', coalesce(a.schede, 0), 's7', coalesce(a.s7, 0),
        'at', a.last_at, 'ex', coalesce(e.n, 0), 'avg', round(e.avg_e::numeric, 1), 'best', e.best, 'pass', coalesce(e.passed, 0))
        order by a.last_at desc nulls last, s.last) from sh s left join ex e on e.qp = s.id left join act a on a.qp = s.id), '[]'::jsonb))
  into res;
  return res;
end $$;

-- ------------------------------------------------------------ feedback dall'app
create table if not exists public.dd_qfeed(
  id bigint generated always as identity primary key,
  qp uuid references public.dd_qp(id) on delete set null,
  nick text,
  kind text not null check (kind in ('idea','problema','domanda','altro')),
  body text not null check (length(body) between 3 and 800),
  ctx text check (ctx is null or length(ctx) <= 300),
  done boolean not null default false,
  created_at timestamptz not null default now());
create index if not exists dd_qfeed_d on public.dd_qfeed(done, created_at desc);
alter table public.dd_qfeed enable row level security;

create or replace function public.qfeed_send(p_tok text, p_kind text, p_body text, p_ctx text default '') returns void
language plpgsql volatile security definer set search_path = public as $$
declare q uuid := public.dd_qpid(p_tok); b text := trim(coalesce(p_body, '')); nk text; c text := left(trim(coalesce(p_ctx, '')), 300);
begin
  if length(b) < 3 or length(b) > 800 then raise exception 'scrivi da 3 a 800 caratteri'; end if;
  if q is not null then
    if (select count(*) from public.dd_qfeed where qp = q and created_at > now() - interval '1 day') >= 8 then raise exception 'per oggi basta, riprova domani'; end if;
    select nick into nk from public.dd_qp where id = q;
  else
    if (select count(*) from public.dd_qfeed where qp is null and created_at > now() - interval '1 hour') >= 40 then raise exception 'troppi messaggi, riprova tra un po'; end if;
  end if;
  if exists(select 1 from public.dd_qfeed where body = b and created_at > now() - interval '1 day' and qp is not distinct from q) then return; end if;
  insert into public.dd_qfeed(qp, nick, kind, body, ctx) values (q, nk, case when p_kind in ('idea','problema','domanda','altro') then p_kind else 'altro' end, b, nullif(c, ''));
end $$;

create or replace function public.qfeed_list(p_filter text default 'new') returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare sid text;
begin
  select id into sid from public.dd_schools order by created_at limit 1;
  if sid is null or not public.dd_is_manager(sid) then raise exception 'non autorizzato'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'kind', f.kind, 'body', f.body, 'ctx', f.ctx, 'nick', f.nick,
      'name', nullif(trim(coalesce(p.first, '') || ' ' || coalesce(p.last, '')), ''), 'at', f.created_at, 'done', f.done) order by f.created_at desc)
    from (select * from public.dd_qfeed where p_filter = 'all' or not done order by created_at desc limit 200) f
    left join public.dd_qp p on p.id = f.qp), '[]'::jsonb);
end $$;

create or replace function public.qfeed_done(p_id bigint, p_done boolean default true) returns void
language plpgsql volatile security definer set search_path = public as $$
declare sid text;
begin
  select id into sid from public.dd_schools order by created_at limit 1;
  if sid is null or not public.dd_is_manager(sid) then raise exception 'non autorizzato'; end if;
  update public.dd_qfeed set done = coalesce(p_done, true) where id = p_id;
end $$;

-- ------------------------------------------------------------ sponsor: quante volte è stato visto (nessun dato personale)
create table if not exists public.dd_qad(
  id bigint generated always as identity primary key,
  ad text not null default 'eolo' check (length(ad) between 2 and 20),
  kind text not null check (kind in ('banner','break','open','call','wa','mail','site','skip')),
  created_at timestamptz not null default now());
create index if not exists dd_qad_t on public.dd_qad(created_at desc);
alter table public.dd_qad enable row level security;

create or replace function public.qad_log(p_kind text, p_ad text default 'eolo') returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if p_kind not in ('banner','break','open','call','wa','mail','site','skip') then return; end if;
  if (select count(*) from public.dd_qad where created_at > now() - interval '1 minute') >= 600 then return; end if;
  insert into public.dd_qad(ad, kind) values (left(coalesce(p_ad, 'eolo'), 20), p_kind);
end $$;

create or replace function public.qad_stats(p_days int default 30) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare sid text;
begin
  select id into sid from public.dd_schools order by created_at limit 1;
  if sid is null or not public.dd_is_manager(sid) then raise exception 'non autorizzato'; end if;
  return jsonb_build_object('days', greatest(1, least(365, coalesce(p_days, 30))),
    'counts', coalesce((select jsonb_object_agg(kind, n) from (select kind, count(*) n from public.dd_qad
        where created_at > now() - greatest(1, least(365, coalesce(p_days, 30))) * interval '1 day' group by kind) x), '{}'::jsonb));
end $$;

-- ------------------------------------------------------------ permessi
revoke all on function public.dd_rome_today(), public.dd_qweek(int), public.dd_qlevel(bigint), public.dd_qxp_rows(timestamptz,timestamptz,uuid),
  public.dd_qxp_total(uuid), public.dd_qstreak(uuid) from public, anon, authenticated;
revoke all on function public.qp_xp_log(text,text,text,int,int,int), public.qp_register(text,text,text,text,boolean,boolean,boolean), public.qp_settings(text,boolean,boolean),
  public.qp_me(text), public.qp_board(text,text), public.qch_new(text,int,text,text,int,int,boolean), public.qch_find(text,text,text),
  public.qfeed_send(text,text,text,text), public.qad_log(text,text), public.qp_staff_stats(), public.qfeed_list(text), public.qfeed_done(bigint,boolean), public.qad_stats(int) from public, anon, authenticated;
grant execute on function public.qp_xp_log(text,text,text,int,int,int), public.qp_register(text,text,text,text,boolean,boolean,boolean), public.qp_settings(text,boolean,boolean),
  public.qp_me(text), public.qp_board(text,text), public.qch_new(text,int,text,text,int,int,boolean), public.qch_find(text,text,text),
  public.qfeed_send(text,text,text,text), public.qad_log(text,text) to anon, authenticated;
grant execute on function public.qp_staff_stats(), public.qfeed_list(text), public.qfeed_done(bigint,boolean), public.qad_stats(int) to authenticated;

-- hardening: search_path fissato; qp_exam_log non più esposta (sostituita da qp_xp_log)
alter function public.dd_qweek(int) set search_path = public;
alter function public.dd_qlevel(bigint) set search_path = public;
alter function public.dd_rome_today() set search_path = public;
revoke execute on function public.qp_exam_log(text,integer,integer,text) from public, anon, authenticated;
