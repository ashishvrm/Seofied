-- The daily Google sync also stores the Pages inventory (from GA4 landing pages) and Search
-- Console's query × page pairs (keyword cannibalization).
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
    where item ->> 'key' in ('analytics.ga4', 'analytics.searchConsole', 'analytics.searchConsoleQueryPages', 'pages.inventory')
    on conflict (client_id, key) do update set data = excluded.data, source = excluded.source, refreshed_at = excluded.refreshed_at;
  end if;
  update public.client_google_properties
  set last_synced_at = now(),
      last_sync_status = case when coalesce(p_error, '') = '' then 'ok' else 'error' end,
      last_sync_error = left(coalesce(p_error, ''), 500)
  where client_id = p_client_id and product = p_product;
end;
$$;
