-- Server log analysis: an editor uploads a web server log (plain or gzip, up to 50 MB) to a
-- private bucket under the client's folder; the worker reads it and stores only aggregates —
-- what Googlebot, Bingbot and AI crawlers requested, verified by DNS — never visitors' IPs.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('server-logs', 'server-logs', false, 52428800, array['text/plain', 'application/gzip', 'application/x-gzip', 'application/octet-stream'])
on conflict (id) do nothing;

-- Folder names are client ids; anything else simply matches no client.
create or replace function private.uuid_or_null(p_text text)
returns uuid
language plpgsql
immutable
set search_path = ''
as $$
begin
  return p_text::uuid;
exception when others then
  return null;
end;
$$;

create policy server_logs_select on storage.objects for select to authenticated
  using (bucket_id = 'server-logs' and (select private.is_client_member(private.uuid_or_null((storage.foldername(name))[1]))));
create policy server_logs_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'server-logs' and (select private.can_edit_client(private.uuid_or_null((storage.foldername(name))[1]))));
create policy server_logs_delete on storage.objects for delete to authenticated
  using (bucket_id = 'server-logs' and (select private.can_edit_client(private.uuid_or_null((storage.foldername(name))[1]))));

create table public.server_log_analyses (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  file_path text not null check (length(file_path) <= 500),
  file_name text not null check (length(file_name) between 1 and 200),
  file_bytes bigint not null check (file_bytes between 1 and 52428800),
  -- A signed link to the uploaded file, made by the uploader for the worker (it holds no storage key).
  source_url text not null check (length(source_url) <= 2000),
  status text not null default 'queued' check (status in ('queued', 'running', 'completed', 'failed')),
  failure_reason text not null default '' check (length(failure_reason) <= 500),
  period_start timestamptz,
  period_end timestamptz,
  total_lines bigint not null default 0,
  parsed_lines bigint not null default 0,
  -- Set once an editor's browser has deleted the raw file (it holds visitors' IP addresses).
  file_removed boolean not null default false,
  summary jsonb check (summary is null or (jsonb_typeof(summary) = 'object' and pg_column_size(summary) <= 1048576)),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  finished_at timestamptz,
  updated_at timestamptz not null default now()
);

create index server_log_analyses_client on public.server_log_analyses (client_id, created_at desc);
create index server_log_analyses_created_by on public.server_log_analyses (created_by);

create trigger server_log_analyses_touch before update on public.server_log_analyses
  for each row execute function private.touch_updated_at();

alter table public.server_log_analyses enable row level security;

create policy server_log_analyses_select on public.server_log_analyses for select to authenticated
  using ((select private.is_client_member(client_id)));
create policy server_log_analyses_delete on public.server_log_analyses for delete to authenticated
  using ((select private.can_edit_client(client_id)));

revoke insert, update on public.server_log_analyses from anon, authenticated;
grant select, delete on public.server_log_analyses to authenticated;

-- An editor queues an uploaded log for analysis.
create or replace function public.queue_log_analysis(p_client_id uuid, p_file_path text, p_file_name text, p_file_bytes bigint, p_source_url text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_workspace_id uuid;
begin
  if (select auth.uid()) is null or not private.can_edit_client(p_client_id) then
    raise exception 'You can’t analyse logs for this client.' using errcode = '42501';
  end if;
  if p_file_path is null or p_file_path not like p_client_id::text || '/%' then
    raise exception 'The file isn’t in this client’s folder.' using errcode = '22023';
  end if;
  if p_source_url is null or position('/storage/v1/object/sign/server-logs/' || p_file_path in p_source_url) = 0 then
    raise exception 'The download link doesn’t match the file.' using errcode = '22023';
  end if;
  if (select count(*) from public.server_log_analyses a where a.client_id = p_client_id and a.status in ('queued', 'running')) >= 3 then
    raise exception 'Three logs are already being analysed for this client. Try again when they finish.' using errcode = '54000';
  end if;
  insert into public.server_log_analyses (client_id, file_path, file_name, file_bytes, source_url)
  values (p_client_id, p_file_path, left(p_file_name, 200), p_file_bytes, p_source_url)
  returning id into v_id;
  select c.workspace_id into v_workspace_id from public.clients c where c.id = p_client_id;
  perform private.enqueue_job('log_analysis', v_workspace_id, p_client_id, jsonb_build_object('analysisId', v_id), v_id::text, now(), 2, 0::smallint);
  return v_id;
end;
$$;

-- The worker: where to download the log, then the results (or why it failed).
create or replace function public.job_log_analysis_source(p_job_secret text, p_job_id uuid, p_worker text)
returns table (analysis_id uuid, source_url text, file_name text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_analysis_id uuid;
begin
  perform private.require_job_secret(p_job_secret);
  select (j.payload ->> 'analysisId')::uuid into v_analysis_id
  from public.background_jobs j
  where j.id = p_job_id and j.kind = 'log_analysis' and j.status = 'running' and j.worker_id = p_worker;
  if v_analysis_id is null then
    raise exception 'This job is not yours to run.' using errcode = '42501';
  end if;
  update public.server_log_analyses set status = 'running' where id = v_analysis_id and status in ('queued', 'running');
  return query select a.id, a.source_url, a.file_name from public.server_log_analyses a where a.id = v_analysis_id and a.status = 'running';
end;
$$;

create or replace function public.job_save_log_analysis(
  p_job_secret text, p_job_id uuid, p_worker text, p_status text, p_failure text, p_summary jsonb default null,
  p_period_start timestamptz default null, p_period_end timestamptz default null, p_total_lines bigint default 0, p_parsed_lines bigint default 0
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_analysis_id uuid;
begin
  perform private.require_job_secret(p_job_secret);
  if p_status not in ('completed', 'failed') then
    raise exception 'Unknown analysis status.' using errcode = '22023';
  end if;
  select (j.payload ->> 'analysisId')::uuid into v_analysis_id
  from public.background_jobs j
  where j.id = p_job_id and j.kind = 'log_analysis' and j.status = 'running' and j.worker_id = p_worker;
  if v_analysis_id is null then
    raise exception 'This job is not yours to run.' using errcode = '42501';
  end if;
  update public.server_log_analyses
  set status = p_status, failure_reason = left(coalesce(p_failure, ''), 500),
      summary = case when p_status = 'completed' then p_summary else null end,
      period_start = p_period_start, period_end = p_period_end,
      total_lines = greatest(coalesce(p_total_lines, 0), 0), parsed_lines = greatest(coalesce(p_parsed_lines, 0), 0),
      finished_at = now(),
      -- The link isn't needed once the file has been read.
      source_url = ''
  where id = v_analysis_id;
end;
$$;

-- After an analysis finishes, an editor's browser deletes the raw file and records it here.
create or replace function public.mark_log_file_removed(p_analysis_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_client_id uuid;
begin
  select a.client_id into v_client_id from public.server_log_analyses a where a.id = p_analysis_id and a.status in ('completed', 'failed');
  if v_client_id is null or (select auth.uid()) is null or not private.can_edit_client(v_client_id) then
    raise exception 'You can’t change this analysis.' using errcode = '42501';
  end if;
  update public.server_log_analyses set file_removed = true where id = p_analysis_id;
end;
$$;

revoke all on function private.uuid_or_null(text) from public;
grant execute on function private.uuid_or_null(text) to authenticated;
revoke all on function public.queue_log_analysis(uuid, text, text, bigint, text) from public, anon;
grant execute on function public.queue_log_analysis(uuid, text, text, bigint, text) to authenticated;
revoke all on function public.mark_log_file_removed(uuid) from public, anon;
grant execute on function public.mark_log_file_removed(uuid) to authenticated;
revoke all on function public.job_log_analysis_source(text, uuid, text) from public;
revoke all on function public.job_save_log_analysis(text, uuid, text, text, text, jsonb, timestamptz, timestamptz, bigint, bigint) from public;
grant execute on function public.job_log_analysis_source(text, uuid, text) to anon, authenticated;
grant execute on function public.job_save_log_analysis(text, uuid, text, text, text, jsonb, timestamptz, timestamptz, bigint, bigint) to anon, authenticated;
