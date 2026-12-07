-- valenti14h: avvisi di sicurezza di Supabase + le sfide non danno più punti in classifica
-- (la classifica e il premio contano solo schede e simulazioni)
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
alter function public.dd_touch() set search_path = public;
alter function public.dd_norm(text) set search_path = public;
alter function public.dd_profane(text) set search_path = public;

create or replace function public.dd_qxp_rows(p_from timestamptz, p_to timestamptz, p_q uuid default null)
returns table(uid uuid, v bigint) language sql stable security definer set search_path to 'public' as $$
  select qp, xp::bigint from public.dd_qxp
   where created_at >= p_from and created_at < p_to and (p_q is null or qp = p_q)
  union all
  select qp, -10::bigint from public.dd_qstrike
   where created_at >= p_from and created_at < p_to and (p_q is null or qp = p_q)
$$;
