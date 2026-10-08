-- Onboarding creates a client with its sites, competitors and topics in one step, so a half-made
-- client never exists. It runs as the definer because a creator whose access is limited to
-- selected clients couldn't otherwise read back (or be granted) the client they just made; the
-- function checks everything row level security would, plus the plan's client limit.
create or replace function public.create_client_project(
  p_workspace_id uuid,
  p_name text,
  p_primary_domain text,
  p_industry text,
  p_markets text[],
  p_sites jsonb,
  p_competitors jsonb,
  p_topics jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_plan text;
  v_limit int;
  v_client_id uuid;
  v_member public.team_members;
begin
  if v_user is null or not private.can_edit_workspace(p_workspace_id) then
    raise exception 'You can’t add clients to this workspace' using errcode = '42501';
  end if;

  select plan into v_plan from public.workspaces where id = p_workspace_id;
  v_limit := case v_plan when 'starter' then 3 when 'growth' then 15 else null end;
  if v_limit is not null and (select count(*) from public.clients where workspace_id = p_workspace_id) >= v_limit then
    raise exception 'Your plan includes % clients. Upgrade to add more.', v_limit using errcode = '23514';
  end if;

  insert into public.clients (workspace_id, name, primary_domain, industry, markets, sites_count, status_note, position)
  values (
    p_workspace_id, trim(p_name), lower(trim(p_primary_domain)), coalesce(trim(p_industry), ''), coalesce(p_markets, '{}'),
    1 + coalesce(jsonb_array_length(p_sites), 0), 'Setting up — first data arriving.',
    coalesce((select max(position) + 1 from public.clients where workspace_id = p_workspace_id), 0)
  )
  returning id into v_client_id;

  insert into public.client_sites (client_id, domain, label, position)
  select v_client_id, lower(trim(site ->> 'domain')), coalesce(site ->> 'label', ''), ordinality - 1
  from jsonb_array_elements(coalesce(p_sites, '[]'::jsonb)) with ordinality as site;

  insert into public.client_competitors (client_id, domain, position)
  select v_client_id, lower(trim(competitor ->> 'domain')), ordinality - 1
  from jsonb_array_elements(coalesce(p_competitors, '[]'::jsonb)) with ordinality as competitor;

  insert into public.client_topics (client_id, name, keyword_count, position)
  select v_client_id, trim(topic ->> 'name'), 0, ordinality - 1
  from jsonb_array_elements(coalesce(p_topics, '[]'::jsonb)) with ordinality as topic;

  -- Someone limited to selected clients gets the client they created.
  select * into v_member from public.team_members where workspace_id = p_workspace_id and user_id = v_user;
  if v_member.id is not null and v_member.client_scope = 'selected' then
    insert into public.team_member_clients (team_member_id, client_id) values (v_member.id, v_client_id);
  end if;

  return v_client_id;
end;
$$;

revoke all on function public.create_client_project(uuid, text, text, text, text[], jsonb, jsonb, jsonb) from public, anon;
grant execute on function public.create_client_project(uuid, text, text, text, text[], jsonb, jsonb, jsonb) to authenticated;
