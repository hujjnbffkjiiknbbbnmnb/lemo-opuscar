-- =====================================================================
--  DRIVEDAR · Valenti · modulo 14b: classifica ragazzi (soprannomi, spunte, tre classifiche)
--  Si aggiunge a valenti14.sql. Rieseguibile.
-- =====================================================================
create table if not exists public.dd_player(
  user_id uuid primary key references public.dd_profiles(id) on delete cascade,
  nick text not null check (nick ~ '^[A-Za-z0-9._-]{3,16}$'),
  created_at timestamptz not null default now());
create unique index if not exists dd_player_nick on public.dd_player(lower(nick));
alter table public.dd_player enable row level security;
drop policy if exists dd_player_own on public.dd_player;
create policy dd_player_own on public.dd_player for select using (user_id = auth.uid());

alter table public.dd_ch_play add column if not exists uid uuid references public.dd_profiles(id) on delete set null;
alter table public.dd_exam add column if not exists lic text not null default 'B' check (lic in ('B','AM'));
alter table public.dd_exam drop constraint if exists dd_exam_secs_check;
alter table public.dd_exam add constraint dd_exam_secs_check check (secs between 0 and 1500);

-- la classifica per scuole non c'è più
drop function if exists public.dd_ch_rank();

create or replace function public.dd_ch_new(p_id text, p_seed int, p_nick text, p_school text, p_score int, p_ms int)
returns void language plpgsql volatile security definer set search_path = public as $$
begin
  if (select count(*) from public.dd_ch where created_at > now() - interval '1 minute') > 120 then raise exception 'troppe sfide'; end if;
  insert into public.dd_ch(id, seed) values (p_id, p_seed);
  insert into public.dd_ch_play(ch, nick, school, score, ms, uid) values (p_id, trim(p_nick), null, p_score, p_ms, auth.uid());
end $$;
create or replace function public.dd_ch_play(p_id text, p_nick text, p_school text, p_score int, p_ms int)
returns void language plpgsql volatile security definer set search_path = public as $$
begin
  if not exists(select 1 from public.dd_ch where id = p_id) then raise exception 'sfida inesistente'; end if;
  if (select count(*) from public.dd_ch_play where ch = p_id) >= 20 then raise exception 'sfida piena'; end if;
  insert into public.dd_ch_play(ch, nick, school, score, ms, uid) values (p_id, trim(p_nick), null, p_score, p_ms, auth.uid());
end $$;

-- la simulazione conta anche per la patente AM (25 minuti); massimo 10 al giorno
drop function if exists public.dd_exam_log(int, int);
create or replace function public.dd_exam_log(p_errors int, p_secs int, p_lic text default 'B') returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if auth.uid() is null or public.dd_blocked() then raise exception 'non autorizzato'; end if;
  if (select count(*) from public.dd_exam where user_id = auth.uid() and created_at > now() - interval '10 minutes') >= 3 then raise exception 'troppo presto'; end if;
  if (select count(*) from public.dd_exam where user_id = auth.uid() and created_at > now() - interval '1 day') >= 10 then raise exception 'per oggi basta, torna domani'; end if;
  insert into public.dd_exam(user_id, errors, n, secs, lic) values (auth.uid(), p_errors, 30, p_secs, case when p_lic = 'AM' then 'AM' else 'B' end);
end $$;

-- soprannome: lo scegli tu, nessun nome vero in classifica
create or replace function public.dd_player_set(p_nick text) returns text
language plpgsql volatile security definer set search_path = public as $$
declare n text := trim(p_nick); bad text[] := array['cazz','fica','figa','merd','stronz','puttan','troia','vaffa','negro','frocio','culo','porco','dio','madonn','hitler','duce','nazi','mafia','bestemm'];
begin
  if auth.uid() is null or public.dd_blocked() then raise exception 'prima entra con un account'; end if;
  if n !~ '^[A-Za-z0-9._-]{3,16}$' then raise exception 'da 3 a 16 caratteri: lettere, numeri, punto, trattino'; end if;
  if exists(select 1 from unnest(bad) b where lower(n) like '%' || b || '%') then raise exception 'scegli un altro soprannome'; end if;
  insert into public.dd_player(user_id, nick) values (auth.uid(), n)
    on conflict (user_id) do update set nick = excluded.nick;
  return n;
exception when unique_violation then raise exception 'soprannome già preso';
end $$;
create or replace function public.dd_player_me() returns text
language sql stable security definer set search_path = public as $$ select nick from public.dd_player where user_id = auth.uid() $$;

-- tre modi di vincere (ultimi 7 giorni, tranne la serie):
--   punti  = risposte giuste nelle simulazioni (e nelle sfide) della settimana
--   serie  = simulazioni di fila con 0 errori, ognuna di almeno 4 minuti
--   sfide  = sfide 1vs1 vinte nella settimana
-- y = true: allievo dell'autoscuola (spunta gialla); false: spunta grigia
create or replace function public.dd_board(p_kind text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare res jsonb; mine jsonb;
begin
  create temporary table if not exists dd_b_tmp(uid uuid, v numeric) on commit drop;
  delete from dd_b_tmp;
  if p_kind = 'punti' then
    insert into dd_b_tmp select uid, sum(v) from (
      select user_id uid, (30 - errors) v from public.dd_exam where created_at > now() - interval '7 days' and secs >= 120
      union all select uid, score from public.dd_ch_play where uid is not null and created_at > now() - interval '7 days') x group by uid;
  elsif p_kind = 'serie' then
    insert into dd_b_tmp select user_id, coalesce(min(rn) filter (where not (errors = 0 and secs >= 240)) - 1, count(*)) from (
      select e.*, row_number() over (partition by user_id order by created_at desc) rn from public.dd_exam e where created_at > now() - interval '60 days') x group by user_id;
  elsif p_kind = 'sfide' then
    insert into dd_b_tmp select w.uid, count(*) from (
      select distinct on (p.ch) p.ch, p.uid, p.created_at from public.dd_ch_play p
      where (select count(*) from public.dd_ch_play q where q.ch = p.ch) >= 2 order by p.ch, p.score desc, p.ms asc) w
      where w.uid is not null and w.created_at > now() - interval '7 days' group by w.uid;
  else raise exception 'classifica sconosciuta'; end if;
  with r as (
    select pl.user_id, pl.nick, b.v, rank() over (order by b.v desc) rk,
      exists(select 1 from public.dd_members m where m.user_id = pl.user_id and m.status = 'ok' and m.role = 'allievo') y
    from dd_b_tmp b join public.dd_player pl on pl.user_id = b.uid where b.v > 0)
  select coalesce(jsonb_agg(jsonb_build_object('nick', nick, 'v', v, 'y', y, 'rk', rk) order by rk, nick), '[]'::jsonb) into res from (select * from r order by rk, nick limit 20) t;
  with r as (
    select pl.user_id, b.v, rank() over (order by b.v desc) rk from dd_b_tmp b join public.dd_player pl on pl.user_id = b.uid where b.v > 0)
  select jsonb_build_object('rk', rk, 'v', v) into mine from r where user_id = auth.uid();
  return jsonb_build_object('top', res, 'me', mine);
end $$;

revoke all on function public.dd_exam_log(int,int,text), public.dd_player_set(text), public.dd_player_me(), public.dd_board(text) from public, anon;
grant execute on function public.dd_exam_log(int,int,text), public.dd_player_set(text), public.dd_player_me(), public.dd_board(text) to authenticated;
grant select on public.dd_player to authenticated;
