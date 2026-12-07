-- Classifica dei ragazzi: sul telefono solo i primi 5; la segreteria vede la classifica completa degli allievi (settimana e settimana scorsa)
create or replace function public.qp_board(p_tok text, p_kind text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare k text := case p_kind when 'punti' then 'settimana' when 'serie' then 'giorni' else p_kind end;
        me_ uuid := public.dd_qpid(p_tok); five int; nn int; res jsonb; mine jsonb; prev jsonb; mev numeric; myshow boolean;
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
    into res from (select * from r order by rk, nick limit 5) t;
  -- la classifica mostra solo i primi 5: per chi è fuori dico quanto manca al quinto posto, non il suo numero
  select (select z.v::int from (select b.v, row_number() over (order by b.v desc, pl.nick) rn from dd_b_tmp b join public.dd_qp pl on pl.id = b.uid
            where b.v > 0 and not pl.banned and coalesce(pl.banned_until <= now(), true) and pl.show_board) z where z.rn = 5),
         (select count(*)::int from dd_b_tmp b join public.dd_qp pl on pl.id = b.uid where b.v > 0 and not pl.banned and coalesce(pl.banned_until <= now(), true) and pl.show_board)
    into five, nn;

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
  return jsonb_build_object('kind', k, 'top', res, 'me', mine, 'prev', prev, 'five', five, 'n', nn, 'ends', extract(epoch from (w1 - now()))::int);
end $$;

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
       wk as (select uid, sum(v)::int v from public.dd_qxp_rows(public.dd_qweek(0), public.dd_qweek(1), null) group by uid),
       pwk as (select uid, sum(v)::int v from public.dd_qxp_rows(public.dd_qweek(-1), public.dd_qweek(0), null) group by uid),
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
        'w', coalesce((select v from wk where uid = s.id), 0), 'pw', coalesce((select v from pwk where uid = s.id), 0), 'at', a.last_at, 'ex', coalesce(e.n, 0), 'avg', round(e.avg_e::numeric, 1), 'best', e.best, 'pass', coalesce(e.passed, 0))
        order by a.last_at desc nulls last, s.last) from sh s left join ex e on e.qp = s.id left join act a on a.qp = s.id), '[]'::jsonb))
  into res;
  return res;
end $$;

