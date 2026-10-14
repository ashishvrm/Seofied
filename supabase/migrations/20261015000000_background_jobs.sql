-- Background jobs: one queue for every kind of long-running work (site audits now; PDF reports,
-- scheduled emails, mention polling and the rest later), run by the worker service.
--
-- Workers hold the job secret, never a service key: they claim jobs with row locks (SKIP LOCKED)
-- and a lease that a crashed worker simply lets expire, so another worker picks the job up again.
-- Failures retry with exponential backoff until the job's attempts run out. People can see the
-- jobs of clients they belong to (for progress), but only the database functions change them.

create table public.background_jobs (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind ~ '^[a-z][a-z0-9_]{1,40}$'),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  client_id uuid references public.clients (id) on delete cascade,
  payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object' and pg_column_size(payload) <= 65536),
  status text not null default 'queued' check (status in ('queued', 'running', 'succeeded', 'failed', 'cancelled')),
  priority smallint not null default 0 check (priority between -10 and 10),
  attempts integer not null default 0 check (attempts >= 0),
  max_attempts integer not null default 5 check (max_attempts between 1 and 20),
  run_after timestamptz not null default now(),
  lease_expires_at timestamptz,
  worker_id text check (worker_id is null or length(worker_id) <= 120),
  progress jsonb not null default '{}'::jsonb check (jsonb_typeof(progress) = 'object' and pg_column_size(progress) <= 8192),
  result jsonb check (result is null or (jsonb_typeof(result) = 'object' and pg_column_size(result) <= 65536)),
  last_error text not null default '' check (length(last_error) <= 1000),
  dedupe_key text check (dedupe_key is null or length(dedupe_key) <= 200),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  finished_at timestamptz,
  updated_at timestamptz not null default now()
);

comment on table public.background_jobs is 'Queue of background work run by the worker service; changed only through the job_* functions.';

-- One live job per dedupe key (e.g. one run per audit), so double clicks and retries never duplicate work.
create unique index background_jobs_live_dedupe on public.background_jobs (kind, dedupe_key)
  where dedupe_key is not null and status in ('queued', 'running');
create index background_jobs_ready on public.background_jobs (kind, priority desc, run_after) where status = 'queued';
create index background_jobs_leases on public.background_jobs (lease_expires_at) where status = 'running';
create index background_jobs_client on public.background_jobs (client_id, created_at desc);
create index background_jobs_workspace on public.background_jobs (workspace_id, created_at desc);
create index background_jobs_created_by on public.background_jobs (created_by);

create trigger background_jobs_touch before update on public.background_jobs
  for each row execute function private.touch_updated_at();

alter table public.background_jobs enable row level security;

create policy background_jobs_select on public.background_jobs for select to authenticated
  using (
    case
      when client_id is null then (select private.is_workspace_member(workspace_id))
      else (select private.is_client_member(client_id))
    end
  );

revoke insert, update, delete on public.background_jobs from anon, authenticated;
grant select on public.background_jobs to authenticated;

-- Internal: add a job (callers check access first) ------------------------------------------------

create or replace function private.enqueue_job(
  p_kind text,
  p_workspace_id uuid,
  p_client_id uuid,
  p_payload jsonb,
  p_dedupe_key text default null,
  p_run_after timestamptz default now(),
  p_max_attempts integer default 5,
  p_priority smallint default 0
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if p_dedupe_key is not null then
    select id into v_id from public.background_jobs
    where kind = p_kind and dedupe_key = p_dedupe_key and status in ('queued', 'running');
    if v_id is not null then
      return v_id;
    end if;
  end if;
  insert into public.background_jobs (kind, workspace_id, client_id, payload, dedupe_key, run_after, max_attempts, priority)
  values (p_kind, p_workspace_id, p_client_id, coalesce(p_payload, '{}'::jsonb), p_dedupe_key, coalesce(p_run_after, now()), p_max_attempts, p_priority)
  returning id into v_id;
  return v_id;
end;
$$;

-- The worker (holding the job secret) -------------------------------------------------------------

-- Hands out up to p_limit ready jobs of the given kinds. A running job whose lease has expired
-- belonged to a worker that died; it is handed out again (its attempt still counts).
create or replace function public.job_claim(p_job_secret text, p_kinds text[], p_worker text, p_limit integer default 1, p_lease_seconds integer default 300)
returns table (id uuid, kind text, workspace_id uuid, client_id uuid, payload jsonb, attempts integer, max_attempts integer)
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.require_job_secret(p_job_secret);
  if p_worker is null or length(p_worker) not between 1 and 120 then
    raise exception 'A worker id is required.' using errcode = '22023';
  end if;

  -- Jobs whose worker died mid-way and have no attempts left are failed instead of retried forever.
  update public.background_jobs j
  set status = 'failed', finished_at = now(), lease_expires_at = null, worker_id = null,
      last_error = left('The worker stopped responding. ' || j.last_error, 1000)
  where j.status = 'running' and j.lease_expires_at < now() and j.attempts >= j.max_attempts and j.kind = any (p_kinds);

  return query
  with picked as (
    select j.id
    from public.background_jobs j
    where j.kind = any (p_kinds)
      and ((j.status = 'queued' and j.run_after <= now()) or (j.status = 'running' and j.lease_expires_at < now()))
    order by j.priority desc, j.run_after
    limit least(greatest(coalesce(p_limit, 1), 1), 20)
    for update skip locked
  )
  update public.background_jobs j
  set status = 'running', attempts = j.attempts + 1, worker_id = p_worker,
      lease_expires_at = now() + make_interval(secs => least(greatest(coalesce(p_lease_seconds, 300), 30), 3600)),
      started_at = coalesce(j.started_at, now())
  from picked
  where j.id = picked.id
  returning j.id, j.kind, j.workspace_id, j.client_id, j.payload, j.attempts, j.max_attempts;
end;
$$;

-- Extends the lease while the worker is busy and records progress. Returns false when the worker
-- no longer owns the job (cancelled, or its lease lapsed and another worker took it): stop work.
create or replace function public.job_heartbeat(p_job_secret text, p_job_id uuid, p_worker text, p_lease_seconds integer default 300, p_progress jsonb default null)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.require_job_secret(p_job_secret);
  update public.background_jobs
  set lease_expires_at = now() + make_interval(secs => least(greatest(coalesce(p_lease_seconds, 300), 30), 3600)),
      progress = case when p_progress is not null and jsonb_typeof(p_progress) = 'object' and pg_column_size(p_progress) <= 8192 then p_progress else progress end
  where id = p_job_id and status = 'running' and worker_id = p_worker;
  return found;
end;
$$;

create or replace function public.job_complete(p_job_secret text, p_job_id uuid, p_worker text, p_result jsonb default null)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.require_job_secret(p_job_secret);
  update public.background_jobs
  set status = 'succeeded', finished_at = now(), lease_expires_at = null, last_error = '',
      result = case when p_result is not null and jsonb_typeof(p_result) = 'object' and pg_column_size(p_result) <= 65536 then p_result else null end
  where id = p_job_id and status = 'running' and worker_id = p_worker;
  return found;
end;
$$;

-- Records a failure. Retryable failures go back in the queue after an exponential backoff
-- (30 s, 1 min, 2 min … capped at an hour) until attempts run out; the rest fail for good.
create or replace function public.job_fail(p_job_secret text, p_job_id uuid, p_worker text, p_error text, p_retryable boolean default true)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
begin
  perform private.require_job_secret(p_job_secret);
  update public.background_jobs
  set status = case when p_retryable and attempts < max_attempts then 'queued' else 'failed' end,
      run_after = case when p_retryable and attempts < max_attempts then now() + least(interval '1 hour', interval '30 seconds' * power(2, attempts - 1)) else run_after end,
      finished_at = case when p_retryable and attempts < max_attempts then null else now() end,
      lease_expires_at = null,
      worker_id = null,
      last_error = left(coalesce(p_error, 'Unknown error'), 1000)
  where id = p_job_id and status = 'running' and worker_id = p_worker
  returning status into v_status;
  return v_status;
end;
$$;

-- Site audits on the worker ----------------------------------------------------------------------

-- An editor's audit (already opened by start_site_audit) is handed to the worker queue.
create or replace function public.queue_site_audit_run(p_audit_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_audit public.site_audits;
  v_workspace_id uuid;
begin
  select * into v_audit from public.site_audits where id = p_audit_id;
  if v_audit.id is null or (select auth.uid()) is null or not private.can_edit_client(v_audit.client_id) then
    raise exception 'You can’t run audits for this client.' using errcode = '42501';
  end if;
  if v_audit.status <> 'running' then
    raise exception 'This audit is no longer running.' using errcode = '55000';
  end if;
  select c.workspace_id into v_workspace_id from public.clients c where c.id = v_audit.client_id;
  return private.enqueue_job('site_audit', v_workspace_id, v_audit.client_id, jsonb_build_object('auditId', v_audit.id), v_audit.id::text, now(), 2, 1::smallint);
end;
$$;

-- The worker swaps the job for the audit's credentials: a fresh worker token (the one the browser
-- request saw is retired) that lasts long enough for large crawls, and the settings snapshot.
create or replace function public.job_site_audit_handoff(p_job_secret text, p_job_id uuid, p_worker text)
returns table (audit_id uuid, worker_token text, settings jsonb)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_audit_id uuid;
  v_token text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  perform private.require_job_secret(p_job_secret);
  select (j.payload ->> 'auditId')::uuid into v_audit_id
  from public.background_jobs j
  where j.id = p_job_id and j.kind = 'site_audit' and j.status = 'running' and j.worker_id = p_worker;
  if v_audit_id is null then
    raise exception 'This job is not yours to run.' using errcode = '42501';
  end if;

  update public.site_audits a
  set worker_token_hash = encode(extensions.digest(v_token, 'sha256'), 'hex'),
      worker_token_expires_at = now() + interval '12 hours',
      last_progress_at = now()
  where a.id = v_audit_id and a.status = 'running';
  if not found then
    return;
  end if;
  return query select a.id, v_token, a.settings from public.site_audits a where a.id = v_audit_id;
end;
$$;

-- Grants --------------------------------------------------------------------------------------------

revoke all on function private.enqueue_job(text, uuid, uuid, jsonb, text, timestamptz, integer, smallint) from public;

revoke all on function public.queue_site_audit_run(uuid) from public, anon;
grant execute on function public.queue_site_audit_run(uuid) to authenticated;

-- Workers run without a session (anon); the job secret is the credential.
revoke all on function public.job_claim(text, text[], text, integer, integer) from public;
revoke all on function public.job_heartbeat(text, uuid, text, integer, jsonb) from public;
revoke all on function public.job_complete(text, uuid, text, jsonb) from public;
revoke all on function public.job_fail(text, uuid, text, text, boolean) from public;
revoke all on function public.job_site_audit_handoff(text, uuid, text) from public;
grant execute on function public.job_claim(text, text[], text, integer, integer) to anon, authenticated;
grant execute on function public.job_heartbeat(text, uuid, text, integer, jsonb) to anon, authenticated;
grant execute on function public.job_complete(text, uuid, text, jsonb) to anon, authenticated;
grant execute on function public.job_fail(text, uuid, text, text, boolean) to anon, authenticated;
grant execute on function public.job_site_audit_handoff(text, uuid, text) to anon, authenticated;

-- The worker's scheduler: opens the next due scheduled audit and queues it (null when none are due).
create or replace function public.job_queue_scheduled_site_audit(p_job_secret text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_client_id uuid;
  v_audit_id uuid;
  v_workspace_id uuid;
begin
  perform private.require_job_secret(p_job_secret);
  select s.client_id into v_client_id
  from public.site_audit_settings s
  where s.schedule <> 'manual' and s.next_run_at <= now()
    and not exists (select 1 from public.site_audits a where a.client_id = s.client_id and a.status = 'running' and a.last_progress_at >= now() - interval '10 minutes')
  order by s.next_run_at
  limit 1
  for update skip locked;
  if v_client_id is null then
    return null;
  end if;
  select o.audit_id into v_audit_id from private.open_site_audit(v_client_id, 'scheduled', null) o;
  select c.workspace_id into v_workspace_id from public.clients c where c.id = v_client_id;
  return private.enqueue_job('site_audit', v_workspace_id, v_client_id, jsonb_build_object('auditId', v_audit_id), v_audit_id::text, now(), 2, 0::smallint);
end;
$$;

revoke all on function public.job_queue_scheduled_site_audit(text) from public;
grant execute on function public.job_queue_scheduled_site_audit(text) to anon, authenticated;
