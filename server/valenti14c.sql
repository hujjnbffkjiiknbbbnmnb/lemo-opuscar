-- =====================================================================
--  DRIVEDAR · Valenti · modulo 14c: quiz per tutti, senza e-mail
--  Profilo = nome, cognome (visti solo dalla segreteria), soprannome (visto da tutti),
--  "allievo dell'autoscuola sì/no" (la segreteria accetta). Si entra con un codice personale
--  generato sul telefono: il server conserva solo la sua impronta (sha256).
--  Solo tabelle e funzioni NUOVE (prefisso qp_ / qch_). Rieseguibile.
-- =====================================================================

-- ---------------------------------------------------------------- profili
create table if not exists public.dd_qp(
  id uuid primary key default gen_random_uuid(),
  tok text not null unique,                                  -- sha256 del codice personale
  school_id text references public.dd_schools(id) on delete set null,
  first text not null check (length(first) between 2 and 30),
  last text not null check (length(last) between 2 and 30),
  nick text not null check (nick ~ '^[A-Za-z0-9._-]{3,16}$'),
  st text not null default 'none' check (st in ('none','pending','ok','no')),   -- spunta gialla solo con 'ok'
  banned boolean not null default false,
  banned_until timestamptz,
  nick_at timestamptz not null default now(),
  created_at timestamptz not null default now());
create unique index if not exists dd_qp_nick on public.dd_qp(lower(nick));
alter table public.dd_qp enable row level security;          -- nessuna policy: si entra solo dalle funzioni

create table if not exists public.dd_qexam(
  id bigint generated always as identity primary key,
  qp uuid not null references public.dd_qp(id) on delete cascade,
  errors int not null check (errors between 0 and 30),
  secs int not null check (secs between 0 and 1500),
  lic text not null default 'B' check (lic in ('B','AM')),
  created_at timestamptz not null default now());
create index if not exists dd_qexam_q on public.dd_qexam(qp, created_at desc);
alter table public.dd_qexam enable row level security;

create table if not exists public.dd_qstrike(
  id bigint generated always as identity primary key,
  qp uuid not null references public.dd_qp(id) on delete cascade,
  why text not null default '',
  created_at timestamptz not null default now());
create index if not exists dd_qstrike_q on public.dd_qstrike(qp, created_at desc);
alter table public.dd_qstrike enable row level security;

create table if not exists public.dd_qreport(
  target uuid not null references public.dd_qp(id) on delete cascade,
  by uuid not null references public.dd_qp(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (target, by));
alter table public.dd_qreport enable row level security;

create table if not exists public.dd_qbonus(
  code text primary key check (code ~ '^[A-Z0-9]{8}$'),
  qp uuid not null references public.dd_qp(id) on delete cascade,
  school_id text not null references public.dd_schools(id) on delete cascade,
  proof jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  redeemed_at timestamptz,
  redeemed_by uuid references public.dd_profiles(id) on delete set null);
alter table public.dd_qbonus enable row level security;

-- ------------------------------------------------------- filtro parolacce
-- toglie maiuscole, accenti, numeri-lettera (0→o, 1→i, 3→e, 4→a, 5→s, 7→t, @→a, $→s), simboli e lettere ripetute
create or replace function public.dd_norm(t text) returns text language sql immutable as $$
  select regexp_replace(
    regexp_replace(
      translate(lower(coalesce(t,'')), '0134578@$àáâèéêìíîòóôùúû!', 'oieastbasaaaeeeiiiooouuui'),
      '[^a-z]', '', 'g'),
    '(.)\1+', '\1', 'g')
$$;
create or replace function public.dd_profane(t text) returns boolean language plpgsql immutable as $$
declare n text := public.dd_norm(t); w text; raw text := lower(coalesce(t,''));
  bad text[] := array['cazz','minch','merd','stronz','puttan','troia','troie','vaffa','fancul','culo','culon','inculo',
    'coglion','bastard','porcod','porcama','diocan','dioporc','diobest','diomerd','cristomerd','bestemm','negro','nigg','frocio','froci','ricchion','mongoloid',
    'zoccola','pompin','sborr','segaiol','rottin','inculat','scopat','scopare','vagin','tette','pisell','cornut',
    'fuck','shit','bitch','dick','pussy','cunt','asshole','whore','stupr','nazis','hitler','fascist','mafios','ammazz'];
begin
  foreach w in array bad loop
    if n like '%' || regexp_replace(w, '(.)\1+', '\1', 'g') || '%' then return true; end if;
  end loop;
  -- parole corte che dentro altre parole sono innocue ("verifica", "significa"): solo se sono parole intere
  if raw ~ '(^|[^a-zàèéìòù])(fica|figa|ficone|figona)([^a-zàèéìòù]|$)' then return true; end if;
  return false;
end $$;

-- ------------------------------------------------------------- utilità interne
create or replace function public.dd_qpid(p_tok text) returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.dd_qp
  where length(coalesce(p_tok,'')) between 20 and 80 and tok = encode(sha256(convert_to(p_tok, 'UTF8')), 'hex')
$$;
create or replace function public.dd_qp_blocked(p_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select banned or coalesce(banned_until > now(), false) from public.dd_qp where id = p_id), false)
$$;

-- ----------------------------------------------------------- profilo: crea e leggi
create or replace function public.qp_register(p_tok text, p_first text, p_last text, p_nick text, p_claim boolean)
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
    insert into public.dd_qp(tok, school_id, first, last, nick, st, nick_at)
      values (encode(sha256(convert_to(p_tok, 'UTF8')), 'hex'), sid, f, l, n, s, now() - interval '2 days');
  exception when unique_violation then raise exception 'soprannome già preso';
  end;
  return jsonb_build_object('nick', n, 'st', s);
end $$;

create or replace function public.qp_me(p_tok text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('nick', nick, 'st', st, 'first', first, 'banned', (banned or coalesce(banned_until > now(), false)),
    'until', banned_until)
  from public.dd_qp where id = public.dd_qpid(p_tok)
$$;

create or replace function public.qp_nick(p_tok text, p_nick text) returns text
language plpgsql volatile security definer set search_path = public as $$
declare q uuid := public.dd_qpid(p_tok); n text := trim(p_nick);
begin
  if q is null then raise exception 'prima crea il profilo'; end if;
  if n !~ '^[A-Za-z0-9._-]{3,16}$' then raise exception 'soprannome da 3 a 16 caratteri: lettere, numeri, punto, trattino'; end if;
  if public.dd_profane(n) then
    insert into public.dd_qstrike(qp, why) values (q, 'soprannome');
    raise exception 'scegli un altro soprannome';
  end if;
  if (select nick_at from public.dd_qp where id = q) > now() - interval '1 day' and (select nick from public.dd_qp where id = q) <> n then
    raise exception 'il soprannome si cambia una volta al giorno'; end if;
  update public.dd_qp set nick = n, nick_at = now() where id = q;
  return n;
exception when unique_violation then raise exception 'soprannome già preso';
end $$;

create or replace function public.qp_delete(p_tok text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare q uuid := public.dd_qpid(p_tok);
begin
  if q is null then return; end if;
  delete from public.dd_qp where id = q;      -- cancella a cascata simulazioni, premi, segnalazioni
end $$;

-- ------------------------------------------------------ simulazioni e punti
create or replace function public.qp_exam_log(p_tok text, p_errors int, p_secs int, p_lic text default 'B') returns int
language plpgsql volatile security definer set search_path = public as $$
declare q uuid := public.dd_qpid(p_tok); n int;
begin
  if q is null or public.dd_qp_blocked(q) then raise exception 'non autorizzato'; end if;
  if (select count(*) from public.dd_qexam where qp = q and created_at > now() - interval '10 minutes') >= 3 then raise exception 'troppo presto'; end if;
  select count(*) into n from public.dd_qexam where qp = q and created_at > now() - interval '1 day';
  if n >= 10 then raise exception 'per oggi basta, torna domani'; end if;
  insert into public.dd_qexam(qp, errors, secs, lic) values (q, greatest(0, least(30, p_errors)), greatest(0, least(1500, p_secs)), case when p_lic = 'AM' then 'AM' else 'B' end);
  return n + 1;
end $$;

-- una parolaccia vista dall'app (commento nascosto, ecc.): -10 punti in classifica; 3 volte in 30 giorni = fuori una settimana
create or replace function public.qp_strike(p_tok text, p_why text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare q uuid := public.dd_qpid(p_tok);
begin
  if q is null then return; end if;
  if (select count(*) from public.dd_qstrike where qp = q and created_at > now() - interval '1 day') >= 5 then return; end if;
  insert into public.dd_qstrike(qp, why) values (q, left(coalesce(p_why, ''), 40));
  if (select count(*) from public.dd_qstrike where qp = q and created_at > now() - interval '30 days') >= 3 then
    update public.dd_qp set banned_until = now() + interval '7 days' where id = q;
  end if;
end $$;

create or replace function public.qp_report(p_tok text, p_nick text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare q uuid := public.dd_qpid(p_tok); t uuid;
begin
  if q is null then raise exception 'prima crea il profilo'; end if;
  select id into t from public.dd_qp where lower(nick) = lower(trim(p_nick));
  if t is null or t = q then return; end if;
  insert into public.dd_qreport(target, by) values (t, q) on conflict do nothing;
end $$;

-- classifica: punti (7 giorni, meno 10 per ogni parolaccia), serie, sfide vinte contro giocatori veri. y = spunta gialla.
create or replace function public.qp_board(p_tok text, p_kind text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare res jsonb; mine jsonb; me_ uuid := public.dd_qpid(p_tok);
begin
  create temporary table if not exists dd_b_tmp(uid uuid, v numeric) on commit drop;
  delete from dd_b_tmp;
  if p_kind = 'punti' then
    insert into dd_b_tmp select uid, sum(v) from (
      select qp uid, (30 - errors) v from public.dd_qexam where created_at > now() - interval '7 days' and secs >= 120
      union all select qp, least(score, 10) from public.dd_ch_play where qp is not null and bot = false and created_at > now() - interval '7 days'
      union all select qp, -10 from public.dd_qstrike where created_at > now() - interval '7 days') x group by uid;
  elsif p_kind = 'serie' then
    insert into dd_b_tmp select qp, coalesce(min(rn) filter (where not (errors = 0 and secs >= 240)) - 1, count(*)) from (
      select e.*, row_number() over (partition by qp order by created_at desc) rn from public.dd_qexam e where created_at > now() - interval '60 days') x group by qp;
  elsif p_kind = 'sfide' then
    insert into dd_b_tmp select w.qp, count(*) from (
      select distinct on (p.ch) p.ch, p.qp, p.created_at from public.dd_ch_play p
      where p.bot = false and (select count(*) from public.dd_ch_play q where q.ch = p.ch and q.bot = false) >= 2 order by p.ch, p.score desc, p.ms asc) w
      where w.qp is not null and w.created_at > now() - interval '7 days' group by w.qp;
  else raise exception 'classifica sconosciuta'; end if;
  with r as (
    select pl.id, pl.nick, b.v, rank() over (order by b.v desc) rk, (pl.st = 'ok') y
    from dd_b_tmp b join public.dd_qp pl on pl.id = b.uid
    where b.v > 0 and not pl.banned and coalesce(pl.banned_until <= now(), true))
  select coalesce(jsonb_agg(jsonb_build_object('nick', nick, 'v', v, 'y', y, 'rk', rk) order by rk, nick), '[]'::jsonb) into res from (select * from r order by rk, nick limit 20) t;
  with r as (
    select pl.id, b.v, rank() over (order by b.v desc) rk from dd_b_tmp b join public.dd_qp pl on pl.id = b.uid
    where b.v > 0 and not pl.banned and coalesce(pl.banned_until <= now(), true))
  select jsonb_build_object('rk', rk, 'v', v) into mine from r where id = me_;
  return jsonb_build_object('top', res, 'me', mine);
end $$;

-- ---------------------------------------------------------------- bonus
create or replace function public.qp_bonus_claim(p_tok text) returns text
language plpgsql volatile security definer set search_path = public as $$
declare q uuid := public.dd_qpid(p_tok); sid text; st_ text; last_claim timestamptz; ok int; c text; pf jsonb;
begin
  if q is null or public.dd_qp_blocked(q) then raise exception 'non autorizzato'; end if;
  select school_id, st into sid, st_ from public.dd_qp where id = q;
  if st_ <> 'ok' or sid is null then raise exception 'il premio è per gli allievi dell''autoscuola'; end if;
  select coalesce(max(created_at), '-infinity') into last_claim from public.dd_qbonus where qp = q;
  select count(*) filter (where errors = 0 and secs >= 240), jsonb_agg(jsonb_build_object('at', created_at, 'secs', secs, 'errors', errors))
    into ok, pf from (select * from public.dd_qexam where qp = q and created_at > last_claim order by created_at desc limit 5) x;
  if coalesce(ok, 0) < 5 then raise exception 'servono 5 simulazioni di fila con 0 errori'; end if;
  c := upper(substr(md5(gen_random_uuid()::text), 1, 8));
  insert into public.dd_qbonus(code, qp, school_id, proof) values (c, q, sid, pf);
  return c;
end $$;

create or replace function public.qp_bonus_check(p_code text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare b public.dd_qbonus; n text;
begin
  select * into b from public.dd_qbonus where code = upper(trim(p_code));
  if b.code is null or not public.dd_is_manager(b.school_id) then return null; end if;
  select first || ' ' || last || ' (' || nick || ')' into n from public.dd_qp where id = b.qp;
  return jsonb_build_object('code', b.code, 'name', n, 'at', b.created_at, 'redeemed', b.redeemed_at, 'proof', b.proof);
end $$;
create or replace function public.qp_bonus_redeem(p_code text) returns boolean
language plpgsql volatile security definer set search_path = public as $$
declare b public.dd_qbonus;
begin
  select * into b from public.dd_qbonus where code = upper(trim(p_code)) for update;
  if b.code is null or not public.dd_is_manager(b.school_id) or b.redeemed_at is not null then return false; end if;
  update public.dd_qbonus set redeemed_at = now(), redeemed_by = auth.uid() where code = b.code;
  return true;
end $$;

-- ------------------------------------------------------------ segreteria
create or replace function public.qp_staff_list(p_filter text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare sid text; res jsonb;
begin
  select id into sid from public.dd_schools order by created_at limit 1;
  if sid is null or not public.dd_is_manager(sid) then raise exception 'non autorizzato'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'first', first, 'last', last, 'nick', nick, 'st', st,
    'banned', (banned or coalesce(banned_until > now(), false)), 'at', created_at,
    'strikes', (select count(*) from public.dd_qstrike s where s.qp = p.id and s.created_at > now() - interval '30 days'),
    'reports', (select count(*) from public.dd_qreport r where r.target = p.id)) order by created_at desc), '[]'::jsonb) into res
  from (select q.* from public.dd_qp q where q.school_id = sid and (
      p_filter = 'all'
      or (p_filter = 'pending' and q.st = 'pending')
      or (p_filter = 'flag' and (q.banned or q.banned_until > now()
          or exists(select 1 from public.dd_qreport r where r.target = q.id)
          or exists(select 1 from public.dd_qstrike s where s.qp = q.id and s.created_at > now() - interval '30 days'))))
    order by q.created_at desc limit 200) p;
  return res;
end $$;

create or replace function public.qp_staff_set(p_id uuid, p_action text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare sid text;
begin
  select school_id into sid from public.dd_qp where id = p_id;
  if sid is null or not public.dd_is_manager(sid) then raise exception 'non autorizzato'; end if;
  if p_action = 'accept' then update public.dd_qp set st = 'ok' where id = p_id;
  elsif p_action = 'reject' then update public.dd_qp set st = 'no' where id = p_id;
  elsif p_action = 'ban' then
    update public.dd_qp set banned = true where id = p_id;
    delete from public.dd_qexam where qp = p_id and created_at > now() - interval '7 days';   -- via i punti della settimana
    update public.dd_ch_play set score = 0 where qp = p_id and created_at > now() - interval '7 days';
  elsif p_action = 'unban' then
    update public.dd_qp set banned = false, banned_until = null where id = p_id;
    delete from public.dd_qreport where target = p_id;
  else raise exception 'azione sconosciuta'; end if;
end $$;

-- ------------------------------------------------------------------ sfide
alter table public.dd_ch add column if not exists open boolean not null default false;
alter table public.dd_ch add column if not exists qp uuid references public.dd_qp(id) on delete set null;
alter table public.dd_ch_play add column if not exists qp uuid references public.dd_qp(id) on delete set null;
alter table public.dd_ch_play add column if not exists bot boolean not null default false;
alter table public.dd_ch_play drop constraint if exists dd_ch_play_score_check;
alter table public.dd_ch_play add constraint dd_ch_play_score_check check (score between 0 and 40);
alter table public.dd_ch_play drop constraint if exists dd_ch_play_ms_check;
alter table public.dd_ch_play add constraint dd_ch_play_ms_check check (ms between 1000 and 600000);
create index if not exists dd_ch_open on public.dd_ch(open, created_at desc) where open;

-- id = patente (m/b) + formato (c/l/t/s) + 6-10 caratteri
create or replace function public.qch_new(p_id text, p_seed int, p_tok text, p_nick text, p_score int, p_ms int, p_open boolean default false)
returns void language plpgsql volatile security definer set search_path = public as $$
declare q uuid := public.dd_qpid(p_tok); n text := trim(coalesce(p_nick, ''));
begin
  if p_id !~ '^[mb][clts][a-z0-9]{6,10}$' then raise exception 'sfida non valida'; end if;
  if q is not null then
    if public.dd_qp_blocked(q) then raise exception 'non autorizzato'; end if;
    select nick into n from public.dd_qp where id = q;
  else
    if length(n) not between 2 and 20 or public.dd_profane(n) then raise exception 'scegli un altro soprannome'; end if;
  end if;
  if (select count(*) from public.dd_ch where created_at > now() - interval '1 minute') > 120 then raise exception 'troppe sfide'; end if;
  insert into public.dd_ch(id, seed, open, qp) values (p_id, p_seed, (p_open and q is not null), q);
  insert into public.dd_ch_play(ch, nick, school, score, ms, qp) values (p_id, n, null, p_score, p_ms, q);
end $$;

create or replace function public.qch_get(p_id text) returns jsonb
language sql stable security definer set search_path = public as $$
  select case when c.id is null then null else jsonb_build_object('seed', c.seed,
    'plays', coalesce((select jsonb_agg(jsonb_build_object('nick', p.nick, 'score', p.score, 'ms', p.ms,
        'y', coalesce((select st = 'ok' from public.dd_qp where id = p.qp), false)) order by p.created_at)
      from public.dd_ch_play p where p.ch = c.id and not p.bot), '[]'::jsonb)) end
  from (select 1) x left join public.dd_ch c on c.id = p_id
$$;

create or replace function public.qch_play(p_id text, p_tok text, p_nick text, p_score int, p_ms int)
returns void language plpgsql volatile security definer set search_path = public as $$
declare q uuid := public.dd_qpid(p_tok); n text := trim(coalesce(p_nick, ''));
begin
  if not exists(select 1 from public.dd_ch where id = p_id) then raise exception 'sfida inesistente'; end if;
  if (select count(*) from public.dd_ch_play where ch = p_id) >= 20 then raise exception 'sfida piena'; end if;
  if q is not null then
    if public.dd_qp_blocked(q) then raise exception 'non autorizzato'; end if;
    select nick into n from public.dd_qp where id = q;
    if exists(select 1 from public.dd_ch_play where ch = p_id and qp = q) then raise exception 'hai già giocato questa sfida'; end if;
  else
    if length(n) not between 2 and 20 or public.dd_profane(n) then raise exception 'scegli un altro soprannome'; end if;
  end if;
  insert into public.dd_ch_play(ch, nick, school, score, ms, qp) values (p_id, n, null, p_score, p_ms, q);
  update public.dd_ch set open = false where id = p_id and open;          -- un avversario trovato: la sfida si chiude
end $$;

-- cerca un avversario vero: una sfida aperta di un altro giocatore, degli ultimi 3 giorni, stesso formato e patente
create or replace function public.qch_find(p_tok text, p_lic text, p_fmt text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare q uuid := public.dd_qpid(p_tok); r record;
begin
  if q is null or public.dd_qp_blocked(q) then return null; end if;
  select c.id, c.seed, p.nick, p.score, p.ms, coalesce((select st = 'ok' from public.dd_qp where id = p.qp), false) y into r
  from public.dd_ch c join public.dd_ch_play p on p.ch = c.id
  where c.open and c.qp is not null and c.qp <> q and c.created_at > now() - interval '3 days'
    and left(c.id, 2) = case when p_lic = 'AM' then 'm' else 'b' end || case when p_fmt in ('c','l','t','s') then p_fmt else 'c' end
    and not exists(select 1 from public.dd_ch_play x where x.ch = c.id and x.qp = q)
    and not public.dd_qp_blocked(c.qp)
  order by random() limit 1;
  if r.id is null then return null; end if;
  return jsonb_build_object('id', r.id, 'seed', r.seed, 'nick', r.nick, 'score', r.score, 'ms', r.ms, 'y', r.y);
end $$;

-- ---------------------------------------------------------------- permessi
revoke all on table public.dd_qp, public.dd_qexam, public.dd_qstrike, public.dd_qreport, public.dd_qbonus from anon, authenticated;
revoke all on function public.qp_register(text,text,text,text,boolean), public.qp_me(text), public.qp_nick(text,text), public.qp_delete(text),
  public.qp_exam_log(text,int,int,text), public.qp_strike(text,text), public.qp_report(text,text), public.qp_board(text,text), public.qp_bonus_claim(text),
  public.qch_new(text,int,text,text,int,int,boolean), public.qch_get(text), public.qch_play(text,text,text,int,int), public.qch_find(text,text,text),
  public.qp_bonus_check(text), public.qp_bonus_redeem(text), public.qp_staff_list(text), public.qp_staff_set(uuid,text),
  public.dd_qpid(text), public.dd_qp_blocked(uuid) from public, anon, authenticated;
grant execute on function public.qp_register(text,text,text,text,boolean), public.qp_me(text), public.qp_nick(text,text), public.qp_delete(text),
  public.qp_exam_log(text,int,int,text), public.qp_strike(text,text), public.qp_report(text,text), public.qp_board(text,text), public.qp_bonus_claim(text),
  public.qch_new(text,int,text,text,int,int,boolean), public.qch_get(text), public.qch_play(text,text,text,int,int), public.qch_find(text,text,text) to anon, authenticated;
grant execute on function public.qp_bonus_check(text), public.qp_bonus_redeem(text), public.qp_staff_list(text), public.qp_staff_set(uuid,text) to authenticated;
grant execute on function public.dd_norm(text), public.dd_profane(text) to anon, authenticated;
