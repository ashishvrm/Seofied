-- Security hardening.
--
-- 1. Access helpers move to a `private` schema that PostgREST does not expose, so they can no
--    longer be called through /rest/v1/rpc by anyone. RLS policies still evaluate them.
-- 2. Policies are split per command so no table has overlapping permissive policies.
-- 3. Writes are role-aware: "Client viewer" members can read a client but not change it.
-- 4. The signup trigger function moves to `private` as well.
-- 5. replace_rows() is executable by signed-in users only (PUBLIC held the grant before).

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- ---------------------------------------------------------------------------
-- Access helpers
-- ---------------------------------------------------------------------------
create or replace function private.is_workspace_member(target_workspace_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.workspace_users wu
    where wu.workspace_id = target_workspace_id and wu.user_id = (select auth.uid())
  );
$$;

create or replace function private.is_workspace_admin(target_workspace_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.workspace_users wu
    where wu.workspace_id = target_workspace_id and wu.user_id = (select auth.uid()) and wu.role = 'Admin'
  );
$$;

create or replace function private.is_client_member(target_client_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.clients cl
    join public.workspace_users wu on wu.workspace_id = cl.workspace_id
    where cl.id = target_client_id and wu.user_id = (select auth.uid())
  );
$$;

-- Editors are every role except read-only client viewers.
create or replace function private.can_edit_client(target_client_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.clients cl
    join public.workspace_users wu on wu.workspace_id = cl.workspace_id
    where cl.id = target_client_id and wu.user_id = (select auth.uid()) and wu.role <> 'Client viewer'
  );
$$;

create or replace function private.can_edit_workspace(target_workspace_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.workspace_users wu
    where wu.workspace_id = target_workspace_id and wu.user_id = (select auth.uid()) and wu.role <> 'Client viewer'
  );
$$;

revoke all on all functions in schema private from public;
grant execute on function private.is_workspace_member(uuid) to authenticated;
grant execute on function private.is_workspace_admin(uuid) to authenticated;
grant execute on function private.is_client_member(uuid) to authenticated;
grant execute on function private.can_edit_client(uuid) to authenticated;
grant execute on function private.can_edit_workspace(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Drop every existing public policy; they are recreated below.
-- ---------------------------------------------------------------------------
do $$
declare p record;
begin
  for p in select tablename, policyname from pg_policies where schemaname = 'public'
  loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Tenancy
-- ---------------------------------------------------------------------------
create policy workspaces_select on public.workspaces
  for select to authenticated using ((select private.is_workspace_member(id)));
create policy workspaces_update on public.workspaces
  for update to authenticated using ((select private.is_workspace_admin(id))) with check ((select private.is_workspace_admin(id)));

create policy workspace_users_select on public.workspace_users
  for select to authenticated using ((select private.is_workspace_member(workspace_id)));
create policy workspace_users_insert on public.workspace_users
  for insert to authenticated with check ((select private.is_workspace_admin(workspace_id)));
create policy workspace_users_update on public.workspace_users
  for update to authenticated using ((select private.is_workspace_admin(workspace_id))) with check ((select private.is_workspace_admin(workspace_id)));
create policy workspace_users_delete on public.workspace_users
  for delete to authenticated using ((select private.is_workspace_admin(workspace_id)));

create policy profiles_own on public.profiles
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy user_settings_own on public.user_settings
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Clients: members read, editors create and update, admins delete.
create policy clients_select on public.clients
  for select to authenticated using ((select private.is_workspace_member(workspace_id)));
create policy clients_insert on public.clients
  for insert to authenticated with check ((select private.can_edit_workspace(workspace_id)));
create policy clients_update on public.clients
  for update to authenticated using ((select private.can_edit_workspace(workspace_id))) with check ((select private.can_edit_workspace(workspace_id)));
create policy clients_delete on public.clients
  for delete to authenticated using ((select private.is_workspace_admin(workspace_id)));

-- ---------------------------------------------------------------------------
-- Workspace administration: members read, admins write.
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['workspace_datasets', 'workspace_settings', 'team_members', 'api_keys', 'integrations', 'ai_providers', 'ai_job_routing']
  loop
    execute format('create policy %I on public.%I for select to authenticated using ((select private.is_workspace_member(workspace_id)))', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select private.is_workspace_admin(workspace_id)))', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select private.is_workspace_admin(workspace_id))) with check ((select private.is_workspace_admin(workspace_id)))', t || '_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using ((select private.is_workspace_admin(workspace_id)))', t || '_delete', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Client-scoped data: members read, editors write.
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['client_domains', 'client_competitors', 'client_topics', 'client_datasets', 'client_settings', 'tracked_keywords', 'tasks', 'alerts', 'alert_rules', 'project_shares', 'content_items', 'site_issues', 'reviews', 'gbp_listings', 'review_auto_rules', 'gbp_posts', 'citation_campaigns', 'outreach_prospects', 'report_schedules']
  loop
    execute format('create policy %I on public.%I for select to authenticated using ((select private.is_client_member(client_id)))', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select private.can_edit_client(client_id)))', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select private.can_edit_client(client_id))) with check ((select private.can_edit_client(client_id)))', t || '_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using ((select private.can_edit_client(client_id)))', t || '_delete', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Old public helpers are no longer referenced by any policy.
-- ---------------------------------------------------------------------------
drop function if exists public.is_workspace_member(uuid);
drop function if exists public.is_workspace_admin(uuid);
drop function if exists public.is_client_member(uuid);

-- ---------------------------------------------------------------------------
-- Signup trigger: invited emails join their workspace.
-- ---------------------------------------------------------------------------
create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (user_id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (user_id) do nothing;

  insert into public.workspace_users (workspace_id, user_id, role)
  select tm.workspace_id, new.id,
         case when tm.role in ('Client viewer', 'Analyst', 'Strategist', 'Admin') then tm.role else 'Analyst' end
  from public.team_members tm
  where lower(tm.email) = lower(new.email) and tm.status <> 'Suspended'
  on conflict do nothing;

  update public.team_members set status = 'Active'
  where lower(email) = lower(new.email) and status = 'Invited';

  return new;
end;
$$;
revoke all on function private.handle_new_user() from public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();
drop function if exists public.handle_new_user();

-- ---------------------------------------------------------------------------
-- replace_rows runs as the caller (RLS applies); only signed-in users may call it.
-- ---------------------------------------------------------------------------
revoke all on function public.replace_rows(text, uuid, jsonb) from public, anon;
grant execute on function public.replace_rows(text, uuid, jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- Missing foreign-key index.
-- ---------------------------------------------------------------------------
create index if not exists api_keys_workspace_id_idx on public.api_keys (workspace_id);
