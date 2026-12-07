-- =====================================================================
--  DRIVEDAR · Valenti · modulo 14 (Campus della Mobilità)
--  Solo tabelle NUOVE: non tocca nulla di quello che c'è già. Rieseguibile.
--  Sfide 1vs1 · classifica scuole · bonus 0 errori · radar scadenze
-- =====================================================================

-- ------------------------------------------------------------ sfide 1vs1
create table if not exists public.dd_ch(
  id text primary key check (id ~ '^[a-z0-9]{8,12}$'),
  seed int not null,
  created_at timestamptz not null default now());
create table if not exists public.dd_ch_play(
  id bigint generated always as identity primary key,
  ch text not null references public.dd_ch(id) on delete cascade,
  nick text not null check (length(nick) between 1 and 20),
  school text check (school is null or length(school) between 2 and 60),
  score int not null check (score between 0 and 10),
  ms int not null check (ms between 3000 and 200000),
  created_at timestamptz not null default now());
create index if not exists dd_ch_play_ch on public.dd_ch_play(ch);
alter table public.dd_ch enable row level security;
alter table public.dd_ch_play enable row level security;
-- nessuna policy: si entra solo dalle funzioni qui sotto

create or replace function public.dd_ch_new(p_id text, p_seed int, p_nick text, p_school text, p_score int, p_ms int)
returns void language plpgsql volatile security definer set search_path = public as $$
begin
  if (select count(*) from public.dd_ch where created_at > now() - interval '1 minute') > 120 then raise exception 'troppe sfide'; end if;
  insert into public.dd_ch(id, seed) values (p_id, p_seed);
  insert into public.dd_ch_play(ch, nick, school, score, ms) values (p_id, trim(p_nick), nullif(trim(coalesce(p_school,'')),''), p_score, p_ms);
end $$;

create or replace function public.dd_ch_get(p_id text) returns jsonb
language sql stable security definer set search_path = public as $$
  select case when c.id is null then null else jsonb_build_object('seed', c.seed,
    'plays', coalesce((select jsonb_agg(jsonb_build_object('nick', p.nick, 'score', p.score, 'ms', p.ms) order by p.created_at) from public.dd_ch_play p where p.ch = c.id), '[]'::jsonb)) end
  from (select 1) x left join public.dd_ch c on c.id = p_id
$$;

create or replace function public.dd_ch_play(p_id text, p_nick text, p_school text, p_score int, p_ms int)
returns void language plpgsql volatile security definer set search_path = public as $$
begin
  if not exists(select 1 from public.dd_ch where id = p_id) then raise exception 'sfida inesistente'; end if;
  if (select count(*) from public.dd_ch_play where ch = p_id) >= 20 then raise exception 'sfida piena'; end if;
  insert into public.dd_ch_play(ch, nick, school, score, ms) values (p_id, trim(p_nick), nullif(trim(coalesce(p_school,'')),''), p_score, p_ms);
end $$;

-- classifica istituti: solo scuole con almeno 5 partite negli ultimi 60 giorni; nessun nome di ragazzo esce
create or replace function public.dd_ch_rank() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(r order by (r->>'avg')::numeric desc), '[]'::jsonb) from (
    select jsonb_build_object('school', school, 'n', count(*), 'avg', round(avg(score)::numeric, 2)) r
    from public.dd_ch_play where school is not null and created_at > now() - interval '60 days'
    group by school having count(*) >= 5) q
$$;

-- ------------------------------------------------- simulazioni d'esame + bonus
create table if not exists public.dd_exam(
  id bigint generated always as identity primary key,
  user_id uuid not null references public.dd_profiles(id) on delete cascade,
  errors int not null check (errors between 0 and 30),
  n int not null check (n = 30),
  secs int not null check (secs between 0 and 1200),
  created_at timestamptz not null default now());
create index if not exists dd_exam_u on public.dd_exam(user_id, created_at desc);
create table if not exists public.dd_bonus(
  code text primary key check (code ~ '^[A-Z0-9]{8}$'),
  user_id uuid not null references public.dd_profiles(id) on delete cascade,
  school_id text not null references public.dd_schools(id) on delete cascade,
  proof jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  redeemed_at timestamptz,
  redeemed_by uuid references public.dd_profiles(id) on delete set null);
alter table public.dd_exam enable row level security;
alter table public.dd_bonus enable row level security;
drop policy if exists dd_exam_own on public.dd_exam;
create policy dd_exam_own on public.dd_exam for select using (user_id = auth.uid());
drop policy if exists dd_bonus_own on public.dd_bonus;
create policy dd_bonus_own on public.dd_bonus for select using (user_id = auth.uid());
drop policy if exists dd_bonus_staff on public.dd_bonus;
create policy dd_bonus_staff on public.dd_bonus for select using (public.dd_is_manager(school_id));

create or replace function public.dd_exam_log(p_errors int, p_secs int) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if auth.uid() is null or public.dd_blocked() then raise exception 'non autorizzato'; end if;
  if (select count(*) from public.dd_exam where user_id = auth.uid() and created_at > now() - interval '10 minutes') >= 3 then raise exception 'troppo presto'; end if;
  insert into public.dd_exam(user_id, errors, n, secs) values (auth.uid(), p_errors, 30, p_secs);
end $$;

-- 5 simulazioni di fila con 0 errori (ognuna di almeno 4 minuti), dopo l'ultimo premio ritirato o richiesto
create or replace function public.dd_bonus_claim() returns text
language plpgsql volatile security definer set search_path = public as $$
declare sid text; last_claim timestamptz; ok int; c text; pf jsonb;
begin
  if auth.uid() is null or public.dd_blocked() then raise exception 'non autorizzato'; end if;
  select school_id into sid from public.dd_members where user_id = auth.uid() and status = 'ok' and role = 'allievo' limit 1;
  if sid is null then raise exception 'solo per gli allievi iscritti'; end if;
  select coalesce(max(created_at), '-infinity') into last_claim from public.dd_bonus where user_id = auth.uid();
  select count(*) filter (where errors = 0 and secs >= 240), jsonb_agg(jsonb_build_object('at', created_at, 'secs', secs, 'errors', errors))
    into ok, pf from (select * from public.dd_exam where user_id = auth.uid() and created_at > last_claim order by created_at desc limit 5) x;
  if coalesce(ok, 0) < 5 then raise exception 'servono 5 simulazioni di fila con 0 errori'; end if;
  c := upper(substr(md5(gen_random_uuid()::text), 1, 8));
  insert into public.dd_bonus(code, user_id, school_id, proof) values (c, auth.uid(), sid, pf);
  return c;
end $$;

-- la segreteria controlla e ritira il codice
create or replace function public.dd_bonus_check(p_code text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare b public.dd_bonus; n text;
begin
  select * into b from public.dd_bonus where code = upper(trim(p_code));
  if b.code is null or not public.dd_is_manager(b.school_id) then return null; end if;
  select coalesce(data->>'first','') || ' ' || coalesce(data->>'last','') into n from public.dd_profiles where id = b.user_id;
  return jsonb_build_object('code', b.code, 'name', trim(n), 'at', b.created_at, 'redeemed', b.redeemed_at, 'proof', b.proof);
end $$;
create or replace function public.dd_bonus_redeem(p_code text) returns boolean
language plpgsql volatile security definer set search_path = public as $$
declare b public.dd_bonus;
begin
  select * into b from public.dd_bonus where code = upper(trim(p_code)) for update;
  if b.code is null or not public.dd_is_manager(b.school_id) or b.redeemed_at is not null then return false; end if;
  update public.dd_bonus set redeemed_at = now(), redeemed_by = auth.uid() where code = b.code;
  return true;
end $$;

-- ---------------------------------------------------------- radar scadenze
create table if not exists public.dd_renew(
  id uuid primary key default gen_random_uuid(),
  school_id text not null references public.dd_schools(id) on delete cascade,
  name text not null check (length(name) between 2 and 80),
  phone text check (phone is null or length(phone) between 6 and 20),
  expires date not null,
  done boolean not null default false,
  created_at timestamptz not null default now());
create index if not exists dd_renew_s on public.dd_renew(school_id, expires);
alter table public.dd_renew enable row level security;
drop policy if exists dd_renew_mgr on public.dd_renew;
create policy dd_renew_mgr on public.dd_renew for all
  using (public.dd_is_manager(school_id)) with check (public.dd_is_manager(school_id));

-- permessi: le sfide aprono a chiunque abbia il link; il resto solo a chi è entrato
revoke all on function public.dd_ch_new(text,int,text,text,int,int), public.dd_ch_get(text), public.dd_ch_play(text,text,text,int,int), public.dd_ch_rank(),
  public.dd_exam_log(int,int), public.dd_bonus_claim(), public.dd_bonus_check(text), public.dd_bonus_redeem(text) from public, anon;
grant execute on function public.dd_ch_new(text,int,text,text,int,int), public.dd_ch_get(text), public.dd_ch_play(text,text,text,int,int), public.dd_ch_rank() to anon, authenticated;
grant execute on function public.dd_exam_log(int,int), public.dd_bonus_claim(), public.dd_bonus_check(text), public.dd_bonus_redeem(text) to authenticated;
grant select on public.dd_exam, public.dd_bonus to authenticated;
grant select, insert, update, delete on public.dd_renew to authenticated;
