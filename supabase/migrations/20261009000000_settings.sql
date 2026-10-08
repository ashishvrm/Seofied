-- Settings: a trustworthy audit trail written by the database itself, tighter column access for
-- secrets (API key hashes, encrypted AI provider keys), named plans, a per-provider model choice,
-- white-label branding on shared reports, and the read-only public API behind workspace API keys.

-- Defence in depth: TRUNCATE ignores row level security, so nobody but the owner may use it.
do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public'
  loop
    execute format('revoke truncate, references, trigger on public.%I from anon, authenticated', t);
  end loop;
end $$;

------------------------------------------------------------------------------------------------
-- Plans
------------------------------------------------------------------------------------------------
update public.workspaces set plan = lower(plan);
update public.workspaces set plan = 'growth' where plan not in ('starter', 'growth', 'enterprise');
alter table public.workspaces alter column plan set default 'starter';
alter table public.workspaces add constraint workspaces_plan_check check (plan in ('starter', 'growth', 'enterprise'));
-- Admins rename the workspace; the plan changes only through billing (the table owner).
revoke update on public.workspaces from authenticated;
grant update (name) on public.workspaces to authenticated;

------------------------------------------------------------------------------------------------
-- API keys: the hash is never readable, only the name, prefix and dates are editable.
------------------------------------------------------------------------------------------------
alter table public.api_keys add constraint api_keys_key_hash_check check (key_hash ~ '^[0-9a-f]{64}$') not valid;
alter table public.api_keys validate constraint api_keys_key_hash_check;
revoke select, update on public.api_keys from authenticated;
grant select (id, workspace_id, name, key_prefix, created_by, last_used_at, revoked_at, created_at, updated_at) on public.api_keys to authenticated;
grant update (name, revoked_at) on public.api_keys to authenticated;
revoke all on public.api_keys from anon;
create index if not exists api_keys_workspace_idx on public.api_keys (workspace_id);
create index if not exists api_keys_created_by_idx on public.api_keys (created_by);

------------------------------------------------------------------------------------------------
-- AI providers: keys are encrypted by the app server before they arrive here; the model is
-- optional (empty = the provider's default).
------------------------------------------------------------------------------------------------
alter table public.ai_provider_settings
  add column model text not null default '' check (length(model) <= 80 and model ~ '^[A-Za-z0-9._:/-]*$');
-- Sample rows claimed keys that were never stored: nothing is usable until an admin adds a key.
update public.ai_provider_settings set key_hint = '', enabled = (provider = 'seofied'), monthly_spend_cents = 0 where encrypted_key is null;
update public.ai_job_routing r set provider = 'seofied'
  where not exists (select 1 from public.ai_provider_settings s where s.workspace_id = r.workspace_id and s.provider = r.provider and s.encrypted_key is not null);
revoke all on public.ai_provider_settings from anon;
revoke all on public.ai_job_routing from anon;

------------------------------------------------------------------------------------------------
-- Audit trail: recorded by triggers as the signed-in person, so it can't be skipped or forged.
------------------------------------------------------------------------------------------------
drop policy if exists audit_events_insert on public.audit_events;
revoke insert, update, delete on public.audit_events from authenticated;
revoke all on public.audit_events from anon;
create index if not exists audit_events_workspace_idx on public.audit_events (workspace_id, occurred_at desc);
create index if not exists audit_events_client_idx on public.audit_events (client_id);
create index if not exists audit_events_actor_idx on public.audit_events (actor_user_id);

-- Records one action by the current user. Changes with no signed-in person (seeding,
-- maintenance) are not part of the people-facing trail.
create or replace function private.record_audit(p_workspace_id uuid, p_client_id uuid, p_action text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_actor uuid := (select auth.uid());
  v_label text;
begin
  if v_actor is null then
    return;
  end if;
  select coalesce(nullif(trim(p.full_name), ''), split_part(u.email, '@', 1), 'Someone') into v_label
    from auth.users u left join public.profiles p on p.user_id = u.id where u.id = v_actor;
  insert into public.audit_events (workspace_id, client_id, actor_user_id, actor_label, action)
  values (p_workspace_id, p_client_id, v_actor, coalesce(v_label, 'Someone'), left(p_action, 300));
end;
$$;
revoke all on function private.record_audit(uuid, uuid, text) from public;

create or replace function private.role_label(p_role public.workspace_role)
returns text language sql immutable set search_path = '' as $$
  select case p_role when 'client_viewer' then 'Client viewer' when 'analyst' then 'Analyst' when 'strategist' then 'Strategist' else 'Admin' end;
$$;

create or replace function private.audit_team_members()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    perform private.record_audit(new.workspace_id, null, format('Invited %s as %s', new.email, private.role_label(new.role)));
  elsif tg_op = 'DELETE' then
    perform private.record_audit(old.workspace_id, null, format('Removed %s from the workspace', old.full_name));
  else
    if new.role is distinct from old.role then
      perform private.record_audit(new.workspace_id, null, format('Changed %s’s role to %s', new.full_name, private.role_label(new.role)));
    end if;
    if new.status is distinct from old.status and new.status = 'suspended' then
      perform private.record_audit(new.workspace_id, null, format('Suspended %s', new.full_name));
    elsif new.status is distinct from old.status and old.status = 'suspended' then
      perform private.record_audit(new.workspace_id, null, format('Restored %s’s access', new.full_name));
    end if;
    if new.client_scope is distinct from old.client_scope then
      perform private.record_audit(new.workspace_id, null,
        format('Gave %s access to %s', new.full_name, case new.client_scope when 'all' then 'every client' else 'selected clients only' end));
    end if;
  end if;
  return null;
end;
$$;
create trigger audit_team_members after insert or update or delete on public.team_members
  for each row execute function private.audit_team_members();

create or replace function private.audit_team_member_clients()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_row public.team_member_clients;
  v_member text;
  v_client text;
  v_workspace uuid;
begin
  if tg_op = 'INSERT' then v_row := new; else v_row := old; end if;
  select m.full_name into v_member from public.team_members m where m.id = v_row.team_member_id;
  select c.name, c.workspace_id into v_client, v_workspace from public.clients c where c.id = v_row.client_id;
  if v_workspace is null then
    return null;
  end if;
  perform private.record_audit(v_workspace, v_row.client_id,
    case when tg_op = 'INSERT' then format('Shared %s with %s', v_client, coalesce(v_member, 'a team member'))
         else format('Removed %s’s access to %s', coalesce(v_member, 'a team member'), v_client) end);
  return null;
end;
$$;
create trigger audit_team_member_clients after insert or delete on public.team_member_clients
  for each row execute function private.audit_team_member_clients();

create or replace function private.audit_api_keys()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    perform private.record_audit(new.workspace_id, null, format('Created API key “%s”', new.name));
  elsif new.revoked_at is not null and old.revoked_at is null then
    perform private.record_audit(new.workspace_id, null, format('Revoked API key “%s”', new.name));
  end if;
  return null;
end;
$$;
create trigger audit_api_keys after insert or update of revoked_at on public.api_keys
  for each row execute function private.audit_api_keys();

create or replace function private.provider_label(p_provider public.ai_provider)
returns text language sql immutable set search_path = '' as $$
  select case p_provider when 'seofied' then 'Seofied AI' when 'claude' then 'Anthropic Claude' when 'openai' then 'OpenAI'
    when 'perplexity' then 'Perplexity' when 'gemini' then 'Google Gemini' when 'azure' then 'Azure OpenAI'
    when 'bedrock' then 'AWS Bedrock' else 'Mistral' end;
$$;

-- Never records the key itself: only that one was added, replaced or removed.
create or replace function private.audit_ai_provider_settings()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if new.encrypted_key is not null then
      perform private.record_audit(new.workspace_id, null, format('Added a %s API key', private.provider_label(new.provider)));
    end if;
    return null;
  end if;
  if new.encrypted_key is distinct from old.encrypted_key then
    perform private.record_audit(new.workspace_id, null, format(case
      when new.encrypted_key is null then 'Removed the %s API key'
      when old.encrypted_key is not null then 'Replaced the %s API key'
      else 'Added a %s API key' end, private.provider_label(new.provider)));
  end if;
  if new.enabled is distinct from old.enabled then
    perform private.record_audit(new.workspace_id, null, format('%s %s', case when new.enabled then 'Turned on' else 'Turned off' end, private.provider_label(new.provider)));
  end if;
  return null;
end;
$$;
create trigger audit_ai_provider_settings after insert or update on public.ai_provider_settings
  for each row execute function private.audit_ai_provider_settings();

create or replace function private.audit_ai_job_routing()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_changed boolean;
begin
  if tg_op = 'INSERT' then v_changed := true; else v_changed := new.provider is distinct from old.provider; end if;
  if v_changed then
    perform private.record_audit(new.workspace_id, null, format('Routed %s to %s', new.job, private.provider_label(new.provider)));
  end if;
  return null;
end;
$$;
create trigger audit_ai_job_routing after insert or update on public.ai_job_routing
  for each row execute function private.audit_ai_job_routing();

create or replace function private.audit_integrations()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_was_connected boolean := false;
begin
  if tg_op = 'UPDATE' then v_was_connected := old.connected; end if;
  if new.connected is distinct from v_was_connected then
    perform private.record_audit(new.workspace_id, null, format('%s %s', case when new.connected then 'Connected' else 'Disconnected' end, initcap(replace(new.provider_key, '_', ' '))));
  end if;
  return null;
end;
$$;
create trigger audit_integrations after insert or update on public.integrations
  for each row execute function private.audit_integrations();

create or replace function private.audit_workspaces()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.name is distinct from old.name then
    perform private.record_audit(new.id, null, format('Renamed the workspace to %s', new.name));
  end if;
  return null;
end;
$$;
create trigger audit_workspaces after update on public.workspaces
  for each row execute function private.audit_workspaces();

create or replace function private.audit_clients()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    perform private.record_audit(new.workspace_id, new.id, format('Added client %s', new.name));
  else
    perform private.record_audit(old.workspace_id, null, format('Deleted client %s', old.name));
  end if;
  return null;
end;
$$;
create trigger audit_clients after insert or delete on public.clients
  for each row execute function private.audit_clients();

do $$
declare f text;
begin
  foreach f in array array['audit_team_members', 'audit_team_member_clients', 'audit_api_keys', 'audit_ai_provider_settings',
                           'audit_ai_job_routing', 'audit_integrations', 'audit_workspaces', 'audit_clients']
  loop
    execute format('revoke all on function private.%I() from public', f);
  end loop;
end $$;

------------------------------------------------------------------------------------------------
-- White label: shared reports show the agency name from the workspace's branding when set.
------------------------------------------------------------------------------------------------
create or replace function public.shared_report(p_token text, p_password text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_share public.report_shares;
  v_report public.reports;
  v_client_name text;
  v_agency_name text;
begin
  select * into v_share from public.report_shares
   where token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex');
  if v_share.id is null or v_share.revoked_at is not null or (v_share.expires_at is not null and v_share.expires_at < now()) then
    return jsonb_build_object('status', 'unavailable');
  end if;
  if v_share.password_hash is not null then
    if p_password is null then
      return jsonb_build_object('status', 'password_required');
    end if;
    if extensions.crypt(p_password, v_share.password_hash) <> v_share.password_hash then
      return jsonb_build_object('status', 'wrong_password');
    end if;
  end if;

  select * into v_report from public.reports where id = v_share.report_id;
  select c.name, coalesce(nullif(trim(ws.value ->> 'agencyName'), ''), w.name) into v_client_name, v_agency_name
    from public.clients c
    join public.workspaces w on w.id = c.workspace_id
    left join public.workspace_settings ws on ws.workspace_id = w.id and ws.key = 'workspace.branding'
   where c.id = v_report.client_id;

  update public.report_shares set view_count = view_count + 1, last_viewed_at = now() where id = v_share.id;

  return jsonb_build_object(
    'status', 'ok',
    'title', v_report.title,
    'clientName', v_client_name,
    'preparedBy', case when v_report.white_label then null else v_agency_name end,
    'approvedAt', v_report.approved_at,
    'snapshot', v_report.snapshot
  );
end;
$$;
revoke all on function public.shared_report(text, text) from public;
grant execute on function public.shared_report(text, text) to anon, authenticated;

------------------------------------------------------------------------------------------------
-- Public API: read-only access for a workspace API key. The app server hashes the presented key
-- (SHA-256) and calls these functions; an unknown or revoked key gets nothing.
------------------------------------------------------------------------------------------------
create or replace function private.api_key_workspace(p_key_hash text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_workspace uuid;
begin
  update public.api_keys set last_used_at = now()
   where key_hash = p_key_hash and revoked_at is null
  returning workspace_id into v_workspace;
  return v_workspace;
end;
$$;
revoke all on function private.api_key_workspace(text) from public;

create or replace function public.api_clients(p_key_hash text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_workspace uuid := private.api_key_workspace(p_key_hash);
begin
  if v_workspace is null then
    return null;
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', c.id, 'name', c.name, 'industry', c.industry, 'primaryDomain', c.primary_domain, 'markets', c.markets,
      'visibilityScore', c.visibility_score, 'visibilityChange', c.visibility_change, 'pageOneKeywords', c.page_one_keywords,
      'healthScore', c.health_score, 'aiShare', c.ai_share) order by c.position)
    from public.clients c where c.workspace_id = v_workspace), '[]'::jsonb);
end;
$$;

create or replace function public.api_client_keywords(p_key_hash text, p_client_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_workspace uuid := private.api_key_workspace(p_key_hash);
begin
  if v_workspace is null or not exists (select 1 from public.clients c where c.id = p_client_id and c.workspace_id = v_workspace) then
    return null;
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', k.id, 'keyword', k.keyword, 'tags', k.tags, 'location', k.location, 'device', k.device,
      'frequency', k.frequency, 'trackedSince', k.created_at) order by k.position)
    from public.tracked_keywords k where k.client_id = p_client_id), '[]'::jsonb);
end;
$$;

revoke all on function public.api_clients(text) from public;
revoke all on function public.api_client_keywords(text, uuid) from public;
grant execute on function public.api_clients(text) to anon;
grant execute on function public.api_client_keywords(text, uuid) to anon;
