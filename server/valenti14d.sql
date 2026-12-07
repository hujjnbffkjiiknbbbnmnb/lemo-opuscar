-- Drivedar Valenti · quiz 14d: più patenti (AM, CQC merci, CQC persone, e pronta la C)
-- Cambia solo regole di controllo e due funzioni; nessun dato viene toccato.
alter table public.dd_qexam drop constraint if exists dd_qexam_lic_check;
alter table public.dd_qexam add constraint dd_qexam_lic_check check (lic in ('B','AM','CM','CP','C'));

create or replace function public.qp_exam_log(p_tok text, p_errors int, p_secs int, p_lic text default 'B') returns int
language plpgsql volatile security definer set search_path = public as $$
declare q uuid := public.dd_qpid(p_tok); n int;
begin
  if q is null or public.dd_qp_blocked(q) then raise exception 'non autorizzato'; end if;
  if (select count(*) from public.dd_qexam where qp = q and created_at > now() - interval '10 minutes') >= 3 then raise exception 'troppo presto'; end if;
  select count(*) into n from public.dd_qexam where qp = q and created_at > now() - interval '1 day';
  if n >= 10 then raise exception 'per oggi basta, torna domani'; end if;
  insert into public.dd_qexam(qp, errors, secs, lic) values (q, greatest(0, least(30, p_errors)), greatest(0, least(1500, p_secs)), case when p_lic in ('AM','CM','CP','C') then p_lic else 'B' end);
  return n + 1;
end $$;

create or replace function public.qch_new(p_id text, p_seed int, p_tok text, p_nick text, p_score int, p_ms int, p_open boolean default false)
returns void language plpgsql volatile security definer set search_path = public as $$
declare q uuid := public.dd_qpid(p_tok); n text := trim(coalesce(p_nick, ''));
begin
  if p_id !~ '^[bmqpc][clts][a-z0-9]{6,10}$' then raise exception 'sfida non valida'; end if;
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
  order by random() limit 1;
  if r.id is null then return null; end if;
  return jsonb_build_object('id', r.id, 'seed', r.seed, 'nick', r.nick, 'score', r.score, 'ms', r.ms, 'y', r.y);
end $$;

grant execute on function public.qp_exam_log(text,int,int,text), public.qch_new(text,int,text,text,int,int,boolean), public.qch_find(text,text,text) to anon, authenticated;
