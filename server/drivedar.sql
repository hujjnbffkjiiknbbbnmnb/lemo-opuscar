-- =====================================================================
--  DRIVEDAR · server (Supabase)  ·  versione 1
--  Incolla TUTTO in Supabase → SQL Editor → New query → Run.
--  Si può rieseguire senza perdere dati.
--
--  UNICA COSA DA CAMBIARE: la tua email qui sotto (quella con cui
--  entrerai nel Management). Solo quell'account, con email confermata
--  e codice dal telefono, vede i numeri di tutta l'app.
-- =====================================================================
create table if not exists public.dd_admins(email text primary key);
insert into public.dd_admins(email) values (lower(trim('LA-TUA-EMAIL@esempio.it'))) on conflict do nothing;
delete from public.dd_admins where email like '%@esempio.it';

-- ---------------------------------------------------------------- tabelle
create table if not exists public.dd_profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('allievo','ospite','titolare','istruttore','insegnante','segreteria')),
  blocked boolean not null default false,
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 20000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now());

create table if not exists public.dd_private(
  id uuid primary key references public.dd_profiles(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 4000),
  updated_at timestamptz not null default now());

create table if not exists public.dd_schools(
  id text primary key check (length(id) between 6 and 40),
  owner uuid not null references public.dd_profiles(id) on delete cascade,
  verified boolean not null default false,
  hidden boolean not null default false,
  suspended boolean not null default false,
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 30000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now());

create table if not exists public.dd_members(
  id text primary key check (length(id) between 6 and 40),
  user_id uuid not null references public.dd_profiles(id) on delete cascade,
  school_id text not null references public.dd_schools(id) on delete cascade,
  role text not null default 'allievo',
  status text not null default 'pending' check (status in ('pending','ok','no')),
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 4000),
  updated_at timestamptz not null default now(),
  unique(user_id, school_id));

create table if not exists public.dd_lessons(
  id text primary key check (length(id) between 6 and 40),
  school_id text not null references public.dd_schools(id) on delete cascade,
  student uuid references public.dd_profiles(id) on delete cascade,
  instructor uuid references public.dd_profiles(id) on delete set null,
  type text not null default 'guida' check (type in ('guida','teoria')),
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 8000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now());

create table if not exists public.dd_msgs(
  id text primary key check (length(id) between 6 and 48),
  sender uuid not null references public.dd_profiles(id) on delete cascade,
  recipient uuid not null references public.dd_profiles(id) on delete cascade,
  kind text not null default 'text' check (length(kind) < 20),
  read boolean not null default false,
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 12000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now());

create table if not exists public.dd_posts(
  id text primary key check (length(id) between 6 and 40),
  school_id text not null references public.dd_schools(id) on delete cascade,
  author uuid not null references public.dd_profiles(id) on delete cascade,
  kind text not null default 'foto' check (length(kind) < 20),
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 12000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now());

create table if not exists public.dd_comments(
  id text primary key check (length(id) between 6 and 40),
  post_id text not null references public.dd_posts(id) on delete cascade,
  author uuid not null references public.dd_profiles(id) on delete cascade,
  st text not null default 'ok' check (st in ('ok','rev','no','chk')),
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 6000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now());

create table if not exists public.dd_bips(
  id text primary key,
  post_id text not null references public.dd_posts(id) on delete cascade,
  user_id uuid not null references public.dd_profiles(id) on delete cascade,
  updated_at timestamptz not null default now(),
  unique(post_id, user_id));

create table if not exists public.dd_friends(
  id text primary key check (length(id) between 6 and 40),
  a uuid not null references public.dd_profiles(id) on delete cascade,
  b uuid not null references public.dd_profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','ok')),
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 2000),
  updated_at timestamptz not null default now(),
  check (a <> b));
create unique index if not exists dd_friends_pair on public.dd_friends(least(a,b), greatest(a,b));

create table if not exists public.dd_calls(
  id text primary key check (length(id) between 6 and 40),
  caller uuid not null references public.dd_profiles(id) on delete cascade,
  callee uuid not null references public.dd_profiles(id) on delete cascade,
  status text not null default 'ringing' check (status in ('ringing','answered','declined','missed')),
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now());

create table if not exists public.dd_reports(
  id text primary key check (length(id) between 6 and 40),
  author uuid not null references public.dd_profiles(id) on delete cascade,
  status text not null default 'open' check (status in ('open','done','ignored')),
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 6000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now());

create table if not exists public.dd_app(
  id text primary key check (id = 'app'),
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 8000),
  updated_at timestamptz not null default now());
insert into public.dd_app(id) values ('app') on conflict do nothing;

create table if not exists public.dd_activity(
  user_id uuid not null references public.dd_profiles(id) on delete cascade,
  day date not null,
  last_seen timestamptz not null default now(),
  primary key(user_id, day));

create table if not exists public.dd_views(
  school_id text primary key references public.dd_schools(id) on delete cascade,
  n integer not null default 0,
  updated_at timestamptz not null default now());

create table if not exists public.dd_deleted(
  t text not null, id text not null, at timestamptz not null default clock_timestamp(),
  primary key(t, id));

create index if not exists dd_members_school on public.dd_members(school_id, status);
create index if not exists dd_lessons_school on public.dd_lessons(school_id);
create index if not exists dd_lessons_student on public.dd_lessons(student);
create index if not exists dd_msgs_sender on public.dd_msgs(sender);
create index if not exists dd_msgs_recipient on public.dd_msgs(recipient);
create index if not exists dd_posts_school on public.dd_posts(school_id);
create index if not exists dd_comments_post on public.dd_comments(post_id);
create index if not exists dd_bips_post on public.dd_bips(post_id);
create index if not exists dd_calls_callee on public.dd_calls(callee);
create index if not exists dd_deleted_at on public.dd_deleted(at);

-- ---------------------------------------------------------------- funzioni di controllo
create or replace function public.dd_is_admin() returns boolean
language sql stable security definer set search_path = public, auth as $$
  select coalesce(auth.jwt()->>'aal','') = 'aal2' and exists(
    select 1 from auth.users u join public.dd_admins a on a.email = lower(u.email)
    where u.id = auth.uid() and u.email_confirmed_at is not null)
$$;

create or replace function public.dd_blocked() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select blocked from public.dd_profiles where id = auth.uid()), true)
$$;

create or replace function public.dd_role_in(sid text) returns text
language sql stable security definer set search_path = public as $$
  select role from public.dd_members where user_id = auth.uid() and school_id = sid and status = 'ok' limit 1
$$;

create or replace function public.dd_is_member(sid text) returns boolean
language sql stable security definer set search_path = public as $$ select public.dd_role_in(sid) is not null $$;

create or replace function public.dd_is_staff(sid text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.dd_role_in(sid) in ('titolare','istruttore','insegnante','segreteria'), false)
$$;

create or replace function public.dd_is_manager(sid text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.dd_role_in(sid) in ('titolare','segreteria'), false)
$$;

-- lo staff delle autoscuole è "pubblico" (si vede, si può contattare)
create or replace function public.dd_is_staff_user(t uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.dd_members where user_id = t and status = 'ok'
    and role in ('titolare','istruttore','insegnante','segreteria'))
$$;

create or replace function public.dd_shares_school(t uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.dd_members m1 join public.dd_members m2 on m1.school_id = m2.school_id
    where m1.user_id = auth.uid() and m2.user_id = t and m1.status = 'ok' and m2.status = 'ok')
$$;

-- io sono staff di un'autoscuola dove t è iscritto o ha chiesto di entrare
create or replace function public.dd_staff_over(t uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.dd_members m where m.user_id = t and m.status <> 'no'
    and public.dd_is_staff(m.school_id))
$$;

create or replace function public.dd_friends_with(t uuid, only_ok boolean) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.dd_friends f where ((f.a = auth.uid() and f.b = t) or (f.b = auth.uid() and f.a = t))
    and (not only_ok or f.status = 'ok'))
$$;

create or replace function public.dd_talked_with(t uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.dd_msgs m where (m.sender = auth.uid() and m.recipient = t) or (m.sender = t and m.recipient = auth.uid()))
      or exists(select 1 from public.dd_calls c where (c.caller = auth.uid() and c.callee = t) or (c.caller = t and c.callee = auth.uid()))
$$;

-- chi può vedere il profilo di t: un allievo minorenne NON è visibile agli sconosciuti
create or replace function public.dd_can_see_user(t uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and (
    t = auth.uid() or public.dd_is_admin() or public.dd_is_staff_user(t) or public.dd_shares_school(t)
    or public.dd_staff_over(t) or public.dd_friends_with(t, false) or public.dd_talked_with(t))
$$;

-- chi può scrivere/chiamare t
create or replace function public.dd_can_message(t uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and t <> auth.uid() and not public.dd_blocked()
    and exists(select 1 from public.dd_profiles p where p.id = t and not p.blocked)
    and (public.dd_is_staff_user(t)
      or public.dd_staff_over(t)
      or public.dd_friends_with(t, true)
      or public.dd_talked_with(t)
      or exists(select 1 from public.dd_members m1 join public.dd_members m2 on m1.school_id = m2.school_id
           where m1.user_id = auth.uid() and m2.user_id = t and m1.status = 'ok' and m2.status = 'ok'
             and (m1.role <> 'allievo' or m2.role <> 'allievo')))
$$;

create or replace function public.dd_can_see_post(pid text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.dd_posts p where p.id = pid and (
    public.dd_is_member(p.school_id) or p.author = auth.uid() or public.dd_is_admin()
    or (p.kind <> 'patentato' and exists(select 1 from public.dd_members m where m.user_id = p.author
         and m.school_id = p.school_id and m.status = 'ok' and m.role in ('titolare','istruttore','insegnante','segreteria')))))
$$;

-- ---------------------------------------------------------------- trigger: orari e cancellazioni
create or replace function public.dd_touch() returns trigger language plpgsql as $$
begin new.updated_at := clock_timestamp(); return new; end $$;

create or replace function public.dd_tomb() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.dd_deleted(t, id) values (tg_table_name, old.id::text)
    on conflict (t, id) do update set at = clock_timestamp();
  delete from public.dd_deleted where at < now() - interval '40 days';
  return old;
end $$;

do $$ declare t text; begin
  foreach t in array array['dd_profiles','dd_private','dd_schools','dd_members','dd_lessons','dd_msgs','dd_posts',
    'dd_comments','dd_bips','dd_friends','dd_calls','dd_reports','dd_app','dd_views'] loop
    execute format('drop trigger if exists dd_touch on public.%I', t);
    execute format('create trigger dd_touch before insert or update on public.%I for each row execute function public.dd_touch()', t);
    if t <> 'dd_app' and t <> 'dd_views' then
      execute format('drop trigger if exists dd_tomb on public.%I', t);
      execute format('create trigger dd_tomb after delete on public.%I for each row execute function public.dd_tomb()', t);
    end if;
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;
alter table public.dd_admins enable row level security;
alter table public.dd_activity enable row level security;
alter table public.dd_deleted enable row level security;

-- ---------------------------------------------------------------- trigger: regole che il telefono non può aggirare
create or replace function public.dd_guard_profiles() returns trigger language plpgsql security definer set search_path = public as $$
declare staff_keys text[] := array['step','light','lightBy','lightTs','frExp','frIss','frTries'];
        k text; keep jsonb;
begin
  if public.dd_is_admin() then return new; end if;
  if tg_op = 'INSERT' then
    new.blocked := false;
    if new.role not in ('allievo','ospite','titolare','istruttore','insegnante','segreteria') then raise exception 'ruolo non valido'; end if;
    return new;
  end if;
  new.id := old.id; new.blocked := old.blocked; new.created_at := old.created_at;
  if old.id = auth.uid() then
    if new.role <> old.role and not (old.role in ('allievo','ospite') and new.role in ('allievo','ospite')) then
      raise exception 'il ruolo non si può cambiare';
    end if;
    return new;
  end if;
  -- lo staff può toccare solo lo stato patente, il semaforo e il foglio rosa dei suoi allievi
  new.role := old.role;
  keep := old.data;
  foreach k in array staff_keys loop
    if new.data ? k then keep := jsonb_set(keep, array[k], new.data->k); else keep := keep - k; end if;
  end loop;
  new.data := keep;
  return new;
end $$;
drop trigger if exists dd_guard on public.dd_profiles;
create trigger dd_guard before insert or update on public.dd_profiles for each row execute function public.dd_guard_profiles();

create or replace function public.dd_guard_schools() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.dd_is_admin() then return new; end if;
  if tg_op = 'INSERT' then
    new.verified := false; new.hidden := false; new.suspended := false;
    if coalesce(new.data->'verify'->>'status','none') = 'ok' then new.data := jsonb_set(new.data, '{verify,status}', '"none"'); end if;
    return new;
  end if;
  new.id := old.id; new.owner := old.owner; new.verified := old.verified; new.hidden := old.hidden; new.suspended := old.suspended;
  if coalesce(new.data->'verify'->>'status','none') <> coalesce(old.data->'verify'->>'status','none')
     and coalesce(new.data->'verify'->>'status','none') not in ('pending','none') then
    new.data := jsonb_set(new.data, '{verify}', coalesce(old.data->'verify','{}'::jsonb));
  end if;
  return new;
end $$;
drop trigger if exists dd_guard on public.dd_schools;
create trigger dd_guard before insert or update on public.dd_schools for each row execute function public.dd_guard_schools();

create or replace function public.dd_guard_members() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.role := coalesce((select role from public.dd_profiles where id = new.user_id), 'ospite');
    if new.role = 'ospite' then raise exception 'prima scegli di essere allievo'; end if;
    return new;
  end if;
  new.id := old.id; new.user_id := old.user_id; new.school_id := old.school_id; new.role := old.role;
  if old.role = 'titolare' and not public.dd_is_admin() and new.status <> old.status
     and (select owner from public.dd_schools where id = old.school_id) <> auth.uid() then
    raise exception 'solo il titolare può cambiare la sua iscrizione';
  end if;
  return new;
end $$;
drop trigger if exists dd_guard on public.dd_members;
create trigger dd_guard before insert or update on public.dd_members for each row execute function public.dd_guard_members();

create or replace function public.dd_guard_lessons() returns trigger language plpgsql security definer set search_path = public as $$
declare start timestamptz; hrs numeric; late text; free boolean;
begin
  if public.dd_is_staff(coalesce(old.school_id, new.school_id)) then
    if tg_op = 'UPDATE' and new.school_id <> old.school_id then raise exception 'non si cambia autoscuola'; end if;
    if new.student is not null and not exists(select 1 from public.dd_members where user_id = new.student and school_id = new.school_id and status = 'ok') then
      raise exception 'allievo non iscritto a questa autoscuola';
    end if;
    return new;
  end if;
  if tg_op = 'INSERT' or old.student is distinct from auth.uid() then raise exception 'non consentito'; end if;
  -- l'allievo può solo disdire una sua guida futura; se è tardi lo decide il server
  if new.school_id <> old.school_id or new.student is distinct from old.student or new.instructor is distinct from old.instructor
     or new.type <> old.type or (new.data - 'status' - 'charged' - 'cancelTs') <> (old.data - 'status' - 'charged' - 'cancelTs') then
    raise exception 'l''allievo può solo disdire la guida';
  end if;
  if coalesce(new.data->>'status','') = coalesce(old.data->>'status','') then new.data := old.data; return new; end if;
  if old.type <> 'guida' or old.data->>'status' <> 'prog' or new.data->>'status' <> 'disdetta' then raise exception 'non consentito'; end if;
  start := ((old.data->>'date') || ' ' || (old.data->>'time'))::timestamp at time zone 'Europe/Rome';
  if start <= now() then raise exception 'la guida è già iniziata'; end if;
  select coalesce((data->'policy'->>'hours')::numeric, 0), coalesce(data->'policy'->>'late','pagata') into hrs, late
    from public.dd_schools where id = old.school_id;
  free := coalesce(hrs,0) = 0 or late = 'gratis' or start - now() >= make_interval(secs => hrs * 3600);
  new.data := old.data || jsonb_build_object('status','disdetta','charged', not free,
    'cancelTs', floor(extract(epoch from now()) * 1000)::bigint);
  return new;
end $$;
drop trigger if exists dd_guard on public.dd_lessons;
create trigger dd_guard before insert or update on public.dd_lessons for each row execute function public.dd_guard_lessons();

create or replace function public.dd_guard_msgs() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if new.sender <> auth.uid() then new.read := new.kind = 'call' and new.read; end if;
    return new;
  end if;
  if auth.uid() = old.recipient and auth.uid() <> old.sender then
    new := old; new.read := true; new.updated_at := clock_timestamp();   -- chi riceve può solo segnare "letto"
    return new;
  end if;
  new.id := old.id; new.sender := old.sender; new.recipient := old.recipient; new.kind := old.kind; new.read := old.read;
  return new;
end $$;
drop trigger if exists dd_guard on public.dd_msgs;
create trigger dd_guard before insert or update on public.dd_msgs for each row execute function public.dd_guard_msgs();

create or replace function public.dd_guard_comments() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.dd_is_admin() then return new; end if;
  if tg_op = 'INSERT' then
    if new.st = 'ok' and (new.data->>'text') ~* '(stronz|cazz|vaffanc|merd|coglion|idiot|imbecill|deficient|puttan|troi[ae]|bastard|fanculo|cretin|ritardat|frocio|negr)' then
      new.st := 'no'; new.data := new.data || '{"why":"Linguaggio offensivo","auto":"filtro"}';
    elsif new.st = 'ok' and (new.data->>'text') ~ '(\+?\d[\s.-]?){9,}' then
      new.st := 'rev'; new.data := new.data || '{"why":"Contiene un numero di telefono","auto":"filtro"}';
    end if;
    return new;
  end if;
  new.id := old.id; new.post_id := old.post_id; new.author := old.author;
  if old.st <> 'chk' then new.st := old.st; end if;      -- la moderazione la decide il Management
  if old.author <> auth.uid() then new.data := old.data; new.st := old.st; end if;
  if new.st = 'ok' and old.st = 'chk' and (new.data->>'text') ~* '(stronz|cazz|vaffanc|merd|coglion|puttan|fanculo)' then new.st := 'no'; end if;
  return new;
end $$;
drop trigger if exists dd_guard on public.dd_comments;
create trigger dd_guard before insert or update on public.dd_comments for each row execute function public.dd_guard_comments();

create or replace function public.dd_guard_simple() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_table_name = 'dd_friends' then
    new.id := old.id; new.a := old.a; new.b := old.b;
    if auth.uid() <> old.b and new.status <> old.status then raise exception 'solo chi riceve accetta'; end if;
  elsif tg_table_name = 'dd_calls' then
    new.id := old.id; new.caller := old.caller; new.callee := old.callee;
  elsif tg_table_name = 'dd_posts' then
    new.id := old.id; new.school_id := old.school_id; new.author := old.author;
  elsif tg_table_name = 'dd_reports' then
    if not public.dd_is_admin() then raise exception 'non consentito'; end if;
  end if;
  return new;
end $$;
do $$ declare t text; begin
  foreach t in array array['dd_friends','dd_calls','dd_posts','dd_reports'] loop
    execute format('drop trigger if exists dd_guard on public.%I', t);
    execute format('create trigger dd_guard before update on public.%I for each row execute function public.dd_guard_simple()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------- regole di accesso (Row Level Security)
do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public' and tablename like 'dd\_%' loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- profili
create policy sel on public.dd_profiles for select to authenticated using (public.dd_can_see_user(id));
create policy ins on public.dd_profiles for insert to authenticated with check (id = auth.uid());
create policy upd on public.dd_profiles for update to authenticated
  using (id = auth.uid() or public.dd_is_admin() or exists(select 1 from public.dd_members m where m.user_id = dd_profiles.id
         and m.status = 'ok' and m.role = 'allievo' and public.dd_is_staff(m.school_id)))
  with check (true);
-- dati privati (email, telefono, età): solo tu, lo staff della tua autoscuola e il Management
create policy sel on public.dd_private for select to authenticated using (id = auth.uid() or public.dd_staff_over(id) or public.dd_is_admin());
create policy ins on public.dd_private for insert to authenticated with check (id = auth.uid());
create policy upd on public.dd_private for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
-- autoscuole
create policy sel on public.dd_schools for select to authenticated using (true);
create policy ins on public.dd_schools for insert to authenticated with check (owner = auth.uid() and not public.dd_blocked()
  and (select role from public.dd_profiles where id = auth.uid()) = 'titolare');
create policy upd on public.dd_schools for update to authenticated using (public.dd_is_manager(id) or public.dd_is_admin()) with check (true);
create policy del on public.dd_schools for delete to authenticated using (owner = auth.uid() or public.dd_is_admin());
-- iscrizioni
create policy sel on public.dd_members for select to authenticated
  using (status = 'ok' or user_id = auth.uid() or public.dd_is_staff(school_id) or public.dd_is_admin());
create policy ins on public.dd_members for insert to authenticated with check (user_id = auth.uid() and not public.dd_blocked() and (
  status = 'pending' or (status = 'ok' and role = 'titolare' and exists(select 1 from public.dd_schools s where s.id = school_id and s.owner = auth.uid()))));
create policy upd on public.dd_members for update to authenticated using (public.dd_is_manager(school_id) or public.dd_is_admin()) with check (true);
create policy del on public.dd_members for delete to authenticated using (user_id = auth.uid() or public.dd_is_manager(school_id) or public.dd_is_admin());
-- guide e lezioni
create policy sel on public.dd_lessons for select to authenticated
  using (student = auth.uid() or public.dd_is_staff(school_id) or (type = 'teoria' and public.dd_is_member(school_id)));
create policy ins on public.dd_lessons for insert to authenticated with check (public.dd_is_staff(school_id) and not public.dd_blocked());
create policy upd on public.dd_lessons for update to authenticated using (public.dd_is_staff(school_id) or student = auth.uid()) with check (true);
create policy del on public.dd_lessons for delete to authenticated using (public.dd_is_staff(school_id));
-- messaggi: li leggono solo i due interessati (nemmeno il Management)
create policy sel on public.dd_msgs for select to authenticated using (sender = auth.uid() or recipient = auth.uid());
create policy ins on public.dd_msgs for insert to authenticated with check (
  (sender = auth.uid() and public.dd_can_message(recipient))
  or (kind = 'call' and exists(select 1 from public.dd_calls c where 'c_' || c.id = dd_msgs.id and c.caller = sender
       and c.callee = recipient and (c.caller = auth.uid() or c.callee = auth.uid()))));
create policy upd on public.dd_msgs for update to authenticated using (sender = auth.uid() or recipient = auth.uid()) with check (true);
create policy del on public.dd_msgs for delete to authenticated using (sender = auth.uid());
-- bacheca
create policy sel on public.dd_posts for select to authenticated using (public.dd_can_see_post(id));
create policy ins on public.dd_posts for insert to authenticated with check (author = auth.uid() and public.dd_is_member(school_id) and not public.dd_blocked()
  and (kind not in ('promo','patentato','avviso') or public.dd_is_staff(school_id)));
create policy upd on public.dd_posts for update to authenticated using (author = auth.uid() or public.dd_is_manager(school_id)) with check (true);
create policy del on public.dd_posts for delete to authenticated using (author = auth.uid() or public.dd_is_manager(school_id) or public.dd_is_admin());
create policy sel on public.dd_comments for select to authenticated using (public.dd_can_see_post(post_id) and (
  author = auth.uid() or public.dd_is_admin() or public.dd_is_staff_user(author)
  or public.dd_is_member((select school_id from public.dd_posts where id = post_id))));
create policy ins on public.dd_comments for insert to authenticated with check (author = auth.uid() and not public.dd_blocked()
  and public.dd_can_see_post(post_id) and st in ('ok','rev','no','chk'));
create policy upd on public.dd_comments for update to authenticated using (author = auth.uid() or public.dd_is_admin()) with check (true);
create policy del on public.dd_comments for delete to authenticated using (author = auth.uid() or public.dd_is_admin()
  or public.dd_is_manager((select school_id from public.dd_posts where id = post_id)));
create policy sel on public.dd_bips for select to authenticated using (public.dd_can_see_post(post_id));
create policy ins on public.dd_bips for insert to authenticated with check (user_id = auth.uid() and id = post_id || ':' || user_id::text and public.dd_can_see_post(post_id));
create policy del on public.dd_bips for delete to authenticated using (user_id = auth.uid());
-- amici
create policy sel on public.dd_friends for select to authenticated using (a = auth.uid() or b = auth.uid());
create policy ins on public.dd_friends for insert to authenticated with check (a = auth.uid() and status = 'pending'
  and not public.dd_blocked() and public.dd_can_see_user(b));
create policy upd on public.dd_friends for update to authenticated using (b = auth.uid()) with check (true);
create policy del on public.dd_friends for delete to authenticated using (a = auth.uid() or b = auth.uid());
-- chiamate
create policy sel on public.dd_calls for select to authenticated using (caller = auth.uid() or callee = auth.uid());
create policy ins on public.dd_calls for insert to authenticated with check (caller = auth.uid() and status = 'ringing' and public.dd_can_message(callee));
create policy upd on public.dd_calls for update to authenticated using (caller = auth.uid() or callee = auth.uid()) with check (true);
-- segnalazioni
create policy sel on public.dd_reports for select to authenticated using (author = auth.uid() or public.dd_is_admin());
create policy ins on public.dd_reports for insert to authenticated with check (author = auth.uid() and status = 'open');
create policy upd on public.dd_reports for update to authenticated using (public.dd_is_admin()) with check (true);
-- impostazioni dell'app (logo, slogan, avviso): le legge chiunque, le cambia solo il Management
create policy sel on public.dd_app for select to anon, authenticated using (true);
create policy upd on public.dd_app for update to authenticated using (public.dd_is_admin()) with check (public.dd_is_admin());
create policy sel on public.dd_views for select to authenticated using (true);
create policy sel on public.dd_activity for select to authenticated using (public.dd_is_admin());
create policy sel on public.dd_deleted for select to authenticated using (true);

do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' and tablename like 'dd\_%' loop
    execute format('revoke all on public.%I from anon', t);
  end loop;
end $$;
grant select on public.dd_app to anon;
revoke all on public.dd_admins from anon, authenticated;
revoke insert, update, delete on public.dd_activity, public.dd_views, public.dd_deleted from authenticated;

-- ---------------------------------------------------------------- sincronizzazione (una chiamata per leggere, una per scrivere)
create or replace function public.dd_sync(p_since timestamptz default '-infinity')
returns jsonb language plpgsql stable security invoker set search_path = public as $$
declare out jsonb := jsonb_build_object('now', clock_timestamp()); tb text; rows jsonb;
begin
  if auth.uid() is null then raise exception 'accesso richiesto'; end if;
  foreach tb in array array['dd_profiles','dd_private','dd_schools','dd_members','dd_lessons','dd_msgs','dd_posts',
    'dd_comments','dd_bips','dd_friends','dd_calls','dd_reports','dd_app','dd_views'] loop
    execute format('select coalesce(jsonb_agg(to_jsonb(x)), ''[]'') from public.%I x where x.updated_at > $1', tb) into rows using p_since;
    out := out || jsonb_build_object(tb, rows);
  end loop;
  if p_since > '-infinity' then
    select coalesce(jsonb_agg(jsonb_build_object('t', d.t, 'id', d.id)), '[]') into rows from public.dd_deleted d where d.at > p_since;
    out := out || jsonb_build_object('deleted', rows);
  end if;
  return out;
end $$;

create or replace function public.dd_push(p jsonb)
returns jsonb language plpgsql volatile security invoker set search_path = public as $$
declare it jsonb; t text; r jsonb; cols text; n int; ok jsonb := '[]'; err jsonb := '[]'; idtype text;
begin
  if auth.uid() is null then raise exception 'accesso richiesto'; end if;
  if jsonb_typeof(p) <> 'array' or jsonb_array_length(p) > 300 then raise exception 'troppe modifiche insieme'; end if;
  for it in select * from jsonb_array_elements(p) loop
    t := it->>'t'; r := it->'row';
    begin
      if t is null or t not in ('dd_profiles','dd_private','dd_schools','dd_members','dd_lessons','dd_msgs','dd_posts',
        'dd_comments','dd_bips','dd_friends','dd_calls','dd_reports','dd_app') then raise exception 'tabella non valida'; end if;
      select data_type into idtype from information_schema.columns where table_schema = 'public' and table_name = t and column_name = 'id';
      if it->>'op' = 'del' then
        execute format('delete from public.%I where id = ($1)::%s', t, idtype) using r->>'id';
      else
        select string_agg(quote_ident(column_name), ',') into cols from information_schema.columns
          where table_schema = 'public' and table_name = t and column_name <> 'id'
            and column_name not in ('updated_at','created_at') and r ? column_name;
        n := 0;
        if cols is not null then
          execute format('update public.%I set (%s) = (select %s from jsonb_populate_record(null::public.%I, $1)) where id = ($2)::%s',
            t, cols || ',updated_at', cols || ',now()', t, idtype) using r, r->>'id';
          get diagnostics n = row_count;
        end if;
        if n = 0 then
          execute format('insert into public.%I (id%s) select id%s from jsonb_populate_record(null::public.%I, $1)',
            t, coalesce(',' || cols, ''), coalesce(',' || cols, ''), t) using r;
        end if;
      end if;
      ok := ok || jsonb_build_object('t', t, 'id', r->>'id');
    exception when others then
      err := err || jsonb_build_object('t', t, 'id', r->>'id', 'msg', sqlerrm);
    end;
  end loop;
  return jsonb_build_object('ok', ok, 'err', err);
end $$;

-- presenza (per "online ora" e "entrate oggi") e visite ai profili delle autoscuole
create or replace function public.dd_beat() returns void language sql volatile security definer set search_path = public as $$
  insert into public.dd_activity(user_id, day, last_seen)
  select auth.uid(), (now() at time zone 'Europe/Rome')::date, now() where exists(select 1 from public.dd_profiles where id = auth.uid())
  on conflict (user_id, day) do update set last_seen = now()
$$;
create or replace function public.dd_view(sid text) returns void language sql volatile security definer set search_path = public as $$
  insert into public.dd_views(school_id, n) select sid, 1 where auth.uid() is not null and exists(select 1 from public.dd_schools where id = sid)
  on conflict (school_id) do update set n = public.dd_views.n + 1
$$;

-- numeri veri per il Management (solo conteggi: i messaggi restano privati)
create or replace function public.dd_admin_stats() returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.dd_is_admin() then raise exception 'solo il Management'; end if;
  return jsonb_build_object(
    'msgs', (select count(*) from public.dd_msgs where kind not in ('call')),
    'calls', (select count(*) from public.dd_calls),
    'lessons', (select count(*) from public.dd_lessons),
    'friends', (select count(*) from public.dd_friends where status = 'ok'),
    'lessons7', (select coalesce(jsonb_object_agg(school_id, n), '{}') from (select school_id, count(*) n from public.dd_lessons
                  where created_at > now() - interval '7 days' group by school_id) x),
    'days', (select coalesce(jsonb_object_agg(day, ids), '{}') from (select day::text, jsonb_agg(user_id) ids from public.dd_activity
                  where day > (now() at time zone 'Europe/Rome')::date - 60 group by day) x),
    'seen', (select coalesce(jsonb_object_agg(user_id, floor(extract(epoch from last_seen) * 1000)::bigint), '{}') from
                  (select distinct on (user_id) user_id, last_seen from public.dd_activity order by user_id, last_seen desc) x));
end $$;

-- cancella il mio account e tutto quello che ho scritto
create or replace function public.dd_delete_me() returns void language plpgsql volatile security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'accesso richiesto'; end if;
  if exists(select 1 from public.dd_schools where owner = auth.uid()) then raise exception 'prima chiudi la tua autoscuola'; end if;
  delete from public.dd_profiles where id = auth.uid();
  delete from public.dd_activity where user_id = auth.uid();
  delete from auth.users where id = auth.uid();
end $$;

do $$ declare f text; begin
  for f in select p.oid::regprocedure::text from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname like 'dd\_%' loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;

-- ---------------------------------------------------------------- foto (Storage, cartella privata)
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('drivedar', 'drivedar', false, 600000, array['image/jpeg','image/webp','image/png'])
on conflict (id) do update set public = false, file_size_limit = 600000, allowed_mime_types = array['image/jpeg','image/webp','image/png'];

drop policy if exists dd_foto_sel on storage.objects;
drop policy if exists dd_foto_ins on storage.objects;
drop policy if exists dd_foto_del on storage.objects;
--  u/<utente>/…  foto profilo · s/<autoscuola>/…  logo, copertina, post · m/<utenteA>_<utenteB>/…  foto in chat
create policy dd_foto_sel on storage.objects for select to authenticated using (bucket_id = 'drivedar' and (
     ((storage.foldername(name))[1] = 's')
  or ((storage.foldername(name))[1] = 'u' and public.dd_can_see_user(((storage.foldername(name))[2])::uuid))
  or ((storage.foldername(name))[1] = 'm' and auth.uid()::text = any(string_to_array((storage.foldername(name))[2], '_')))));
create policy dd_foto_ins on storage.objects for insert to authenticated with check (bucket_id = 'drivedar' and not public.dd_blocked() and (
     ((storage.foldername(name))[1] = 'u' and (storage.foldername(name))[2] = auth.uid()::text)
  or ((storage.foldername(name))[1] = 's' and (public.dd_is_member((storage.foldername(name))[2])
        or exists(select 1 from public.dd_schools s where s.id = (storage.foldername(name))[2] and s.owner = auth.uid())))
  or ((storage.foldername(name))[1] = 'm' and auth.uid()::text = any(string_to_array((storage.foldername(name))[2], '_'))
        and public.dd_can_message((replace(replace((storage.foldername(name))[2], auth.uid()::text, ''), '_', ''))::uuid))));
create policy dd_foto_del on storage.objects for delete to authenticated using (bucket_id = 'drivedar' and owner = auth.uid());

-- ---------------------------------------------------------------- tempo reale (chat, chiamate, guide)
do $$ declare t text; begin
  foreach t in array array['dd_msgs','dd_calls','dd_lessons','dd_friends','dd_members'] loop
    begin execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null; when undefined_object then null; end;
  end loop;
end $$;

select 'Drivedar: server pronto ✓' as risultato, (select count(*) from public.dd_admins) as admin_impostati;
