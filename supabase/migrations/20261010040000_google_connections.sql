-- Real Google connections. A workspace admin signs in with Google once (OAuth); the refresh token
-- is encrypted by the app (SECRETS_ENCRYPTION_KEY) before it reaches the database and is never
-- readable through the API. Each client then links the GA4 property and Search Console site that
-- belong to it, and syncs write into client_datasets (the same data the screens already read).

create table if not exists public.google_connections (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  google_email text not null check (length(google_email) between 3 and 320),
  scopes text[] not null default '{}',
  encrypted_refresh_token text not null,
  status text not null default 'active' check (status in ('active', 'error')),
  last_error text not null default '' check (length(last_error) <= 500),
  connected_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, google_email)
);
create index if not exists google_connections_connected_by_idx on public.google_connections (connected_by);

drop trigger if exists touch_google_connections on public.google_connections;
create trigger touch_google_connections before update on public.google_connections
for each row execute function private.touch_updated_at();

alter table public.google_connections enable row level security;
drop policy if exists google_connections_select on public.google_connections;
create policy google_connections_select on public.google_connections for select to authenticated
  using ((select private.is_workspace_member(workspace_id)));
drop policy if exists google_connections_delete on public.google_connections;
create policy google_connections_delete on public.google_connections for delete to authenticated
  using ((select private.is_workspace_admin(workspace_id)));

revoke all on public.google_connections from anon, authenticated;
grant select (id, workspace_id, google_email, scopes, status, last_error, connected_by, created_at, updated_at) on public.google_connections to authenticated;
grant delete on public.google_connections to authenticated;

-- Saving goes through this function so admins can store (but never read back) the token.
create or replace function public.save_google_connection(p_workspace_id uuid, p_email text, p_scopes text[], p_encrypted_token text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if (select auth.uid()) is null or not private.is_workspace_admin(p_workspace_id) then
    raise exception 'Only workspace admins can connect Google.' using errcode = '42501';
  end if;
  insert into public.google_connections (workspace_id, google_email, scopes, encrypted_refresh_token, connected_by)
  values (p_workspace_id, lower(trim(p_email)), p_scopes, p_encrypted_token, (select auth.uid()))
  on conflict (workspace_id, google_email) do update
    set scopes = excluded.scopes, encrypted_refresh_token = excluded.encrypted_refresh_token, status = 'active', last_error = '', connected_by = excluded.connected_by
  returning id into v_id;
  return v_id;
end;
$$;

-- Which GA4 property / Search Console site belongs to each client.
create table if not exists public.client_google_properties (
  client_id uuid not null references public.clients (id) on delete cascade,
  product text not null check (product in ('ga4', 'search_console')),
  connection_id uuid not null references public.google_connections (id) on delete cascade,
  property_id text not null check (length(property_id) between 3 and 300),
  property_name text not null default '' check (length(property_name) <= 300),
  last_synced_at timestamptz,
  last_sync_status text not null default 'never' check (last_sync_status in ('never', 'ok', 'error')),
  last_sync_error text not null default '' check (length(last_sync_error) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (client_id, product)
);
create index if not exists client_google_properties_connection_idx on public.client_google_properties (connection_id);

drop trigger if exists touch_client_google_properties on public.client_google_properties;
create trigger touch_client_google_properties before update on public.client_google_properties
for each row execute function private.touch_updated_at();

-- A client may only use a connection from its own workspace.
create or replace function private.same_workspace_connection(p_client_id uuid, p_connection_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.google_connections c
    where c.id = p_connection_id and c.workspace_id = private.workspace_of_client(p_client_id)
  );
$$;

alter table public.client_google_properties enable row level security;
drop policy if exists client_google_properties_select on public.client_google_properties;
create policy client_google_properties_select on public.client_google_properties for select to authenticated
  using ((select private.is_client_member(client_id)));
drop policy if exists client_google_properties_insert on public.client_google_properties;
create policy client_google_properties_insert on public.client_google_properties for insert to authenticated
  with check ((select private.can_edit_client(client_id)) and private.same_workspace_connection(client_id, connection_id));
drop policy if exists client_google_properties_update on public.client_google_properties;
create policy client_google_properties_update on public.client_google_properties for update to authenticated
  using ((select private.can_edit_client(client_id)))
  with check ((select private.can_edit_client(client_id)) and private.same_workspace_connection(client_id, connection_id));
drop policy if exists client_google_properties_delete on public.client_google_properties;
create policy client_google_properties_delete on public.client_google_properties for delete to authenticated
  using ((select private.can_edit_client(client_id)));

revoke all on public.client_google_properties from anon, authenticated;
grant select, delete on public.client_google_properties to authenticated;
grant insert (client_id, product, connection_id, property_id, property_name) on public.client_google_properties to authenticated;
grant update (connection_id, property_id, property_name, last_synced_at, last_sync_status, last_sync_error) on public.client_google_properties to authenticated;

-- Editors syncing now: the encrypted token for the client's linked property (decrypted only by the app).
create or replace function public.google_sync_credentials(p_client_id uuid, p_product text)
returns table (workspace_id uuid, connection_id uuid, google_email text, property_id text, encrypted_refresh_token text)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null or not private.can_edit_client(p_client_id) then
    raise exception 'You can’t sync this client.' using errcode = '42501';
  end if;
  return query
    select c.workspace_id, c.id, c.google_email, p.property_id, c.encrypted_refresh_token
    from public.client_google_properties p
    join public.google_connections c on c.id = p.connection_id
    where p.client_id = p_client_id and p.product = p_product;
end;
$$;

-- Admins listing what a connection can see: the encrypted token for one of their connections.
create or replace function public.google_connection_credentials(p_connection_id uuid)
returns table (workspace_id uuid, google_email text, encrypted_refresh_token text)
language plpgsql
security definer
set search_path = ''
as $$
begin
  return query
    select c.workspace_id, c.google_email, c.encrypted_refresh_token
    from public.google_connections c
    where c.id = p_connection_id and (select auth.uid()) is not null and private.is_workspace_member(c.workspace_id);
end;
$$;

-- The daily sync job (holding the cron secret).
create or replace function private.require_job_secret(p_job_secret text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from private.job_secrets
    where name = 'cron' and secret_hash = encode(extensions.digest(coalesce(p_job_secret, ''), 'sha256'), 'hex')
  ) then
    raise exception 'Not allowed.' using errcode = '42501';
  end if;
end;
$$;

create or replace function public.job_google_sync_targets(p_job_secret text, p_limit integer default 20)
returns table (client_id uuid, product text, workspace_id uuid, connection_id uuid, google_email text, property_id text, encrypted_refresh_token text)
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.require_job_secret(p_job_secret);
  return query
    select p.client_id, p.product, c.workspace_id, c.id, c.google_email, p.property_id, c.encrypted_refresh_token
    from public.client_google_properties p
    join public.google_connections c on c.id = p.connection_id
    where c.status = 'active' and (p.last_synced_at is null or p.last_synced_at < now() - interval '20 hours')
    order by p.last_synced_at nulls first
    limit least(greatest(p_limit, 1), 50);
end;
$$;

create or replace function public.job_save_google_sync(p_job_secret text, p_client_id uuid, p_product text, p_datasets jsonb, p_error text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.require_job_secret(p_job_secret);
  if coalesce(p_error, '') = '' then
    insert into public.client_datasets (client_id, key, data, source, refreshed_at)
    select p_client_id, item ->> 'key', item -> 'data', item ->> 'source', now()
    from jsonb_array_elements(coalesce(p_datasets, '[]')) as entries(item)
    where item ->> 'key' in ('analytics.ga4', 'analytics.searchConsole')
    on conflict (client_id, key) do update set data = excluded.data, source = excluded.source, refreshed_at = excluded.refreshed_at;
  end if;
  update public.client_google_properties
  set last_synced_at = now(),
      last_sync_status = case when coalesce(p_error, '') = '' then 'ok' else 'error' end,
      last_sync_error = left(coalesce(p_error, ''), 500)
  where client_id = p_client_id and product = p_product;
end;
$$;

create or replace function public.job_mark_google_connection_failed(p_job_secret text, p_connection_id uuid, p_error text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.require_job_secret(p_job_secret);
  update public.google_connections set status = 'error', last_error = left(coalesce(p_error, ''), 500) where id = p_connection_id;
end;
$$;

revoke all on function private.same_workspace_connection(uuid, uuid) from public;
revoke all on function private.require_job_secret(text) from public;
revoke all on function public.save_google_connection(uuid, text, text[], text) from public, anon;
revoke all on function public.google_sync_credentials(uuid, text) from public, anon;
revoke all on function public.google_connection_credentials(uuid) from public, anon;
revoke all on function public.job_google_sync_targets(text, integer) from public;
revoke all on function public.job_save_google_sync(text, uuid, text, jsonb, text) from public;
revoke all on function public.job_mark_google_connection_failed(text, uuid, text) from public;
grant execute on function public.save_google_connection(uuid, text, text[], text) to authenticated;
grant execute on function public.google_sync_credentials(uuid, text) to authenticated;
grant execute on function public.google_connection_credentials(uuid) to authenticated;
grant execute on function public.job_google_sync_targets(text, integer) to anon;
grant execute on function public.job_save_google_sync(text, uuid, text, jsonb, text) to anon;
grant execute on function public.job_mark_google_connection_failed(text, uuid, text) to anon;
