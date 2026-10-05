-- Lets API routes ask "may the signed-in person edit this client?" before doing costly work
-- (AI generation) that isn't itself a row write RLS would check. Security invoker: it answers
-- only for the caller, using the same rule the write policies use.
create or replace function public.can_edit_client(p_client_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select private.can_edit_client(p_client_id);
$$;

revoke execute on function public.can_edit_client(uuid) from public, anon;
grant execute on function public.can_edit_client(uuid) to authenticated;
