-- Approving or declining an agent's proposed action is one atomic step: the decision, an entry in
-- the agent's activity log and an audit event are written together. The function runs as the
-- caller (security invoker), so row level security still applies to every statement, and it
-- enforces the product rule that only strategists and admins approve agent actions.
create or replace function public.decide_agent_approval(p_approval_id uuid, p_approve boolean)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_approval public.agent_approvals;
  v_agent_name text;
  v_workspace_id uuid;
  v_actor text;
  v_verb text := case when p_approve then 'Approved' else 'Declined' end;
begin
  select * into v_approval from public.agent_approvals where id = p_approval_id;
  if v_approval.id is null then
    raise exception 'Approval not found' using errcode = 'P0002';
  end if;
  if v_approval.status <> 'pending' then
    raise exception 'This request was already decided' using errcode = 'P0001';
  end if;

  select workspace_id into v_workspace_id from public.clients where id = v_approval.client_id;
  if not exists (
    select 1 from public.workspace_members
    where workspace_id = v_workspace_id and user_id = (select auth.uid()) and role in ('strategist', 'admin')
  ) then
    raise exception 'Only strategists and admins can approve agent actions' using errcode = '42501';
  end if;

  select name into v_agent_name from public.agents where id = v_approval.agent_id;
  select coalesce(nullif(full_name, ''), 'A teammate') into v_actor from public.profiles where user_id = (select auth.uid());
  v_actor := coalesce(v_actor, 'A teammate');

  update public.agent_approvals
     set status = case when p_approve then 'approved'::public.approval_status else 'rejected'::public.approval_status end,
         decided_by = (select auth.uid()),
         decided_at = now()
   where id = p_approval_id;

  insert into public.agent_activity (client_id, agent_id, summary)
  values (v_approval.client_id, v_approval.agent_id, v_verb || ' by ' || v_actor || ': ' || v_approval.title);

  insert into public.audit_events (workspace_id, client_id, actor_user_id, actor_label, action)
  values (v_workspace_id, v_approval.client_id, (select auth.uid()), v_actor, v_verb || ' ' || v_agent_name || ': ' || v_approval.title);
end;
$$;

revoke all on function public.decide_agent_approval(uuid, boolean) from public, anon;
grant execute on function public.decide_agent_approval(uuid, boolean) to authenticated;
