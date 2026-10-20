-- The daily Search Console sync also records Google's own daily position for each tracked keyword
-- (rankings.searchConsoleHistory): the sync targets now carry the client's tracked keywords.

drop function if exists public.job_google_sync_targets(text, integer);

create function public.job_google_sync_targets(p_job_secret text, p_limit integer default 20)
returns table (
  client_id uuid,
  product text,
  workspace_id uuid,
  connection_id uuid,
  google_email text,
  property_id text,
  encrypted_refresh_token text,
  tracked_keywords text[]
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.require_job_secret(p_job_secret);
  return query
    select p.client_id, p.product, c.workspace_id, c.id, c.google_email, p.property_id, c.encrypted_refresh_token,
           case when p.product = 'search_console'
             then coalesce((select array_agg(k.keyword order by k.created_at) from public.tracked_keywords k where k.client_id = p.client_id), '{}')
             else '{}'::text[]
           end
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
    where item ->> 'key' in ('analytics.ga4', 'analytics.searchConsole', 'analytics.searchConsoleQueryPages', 'pages.inventory', 'rankings.searchConsoleHistory')
    on conflict (client_id, key) do update set data = excluded.data, source = excluded.source, refreshed_at = excluded.refreshed_at;
  end if;
  update public.client_google_properties
  set last_synced_at = now(),
      last_sync_status = case when coalesce(p_error, '') = '' then 'ok' else 'error' end,
      last_sync_error = left(coalesce(p_error, ''), 500)
  where client_id = p_client_id and product = p_product;
end;
$$;

revoke all on function public.job_google_sync_targets(text, integer) from public;
grant execute on function public.job_google_sync_targets(text, integer) to anon;
