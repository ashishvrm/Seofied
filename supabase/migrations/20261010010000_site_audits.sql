-- Site audits: a real crawl of a client's site, its checks (errors, warnings, notices), the pages
-- it found and Core Web Vitals, with every audit kept for history.
--
-- The crawl runs in the background on the app server. It never acts as a person and never uses a
-- service key: starting an audit (as an editor) mints a random token whose SHA-256 hash is stored
-- on the audit row, and the worker can only write to that one audit, through the
-- site_audit_worker_* functions, while it is running and the token is unexpired.

-- Settings ---------------------------------------------------------------------------------------

create table if not exists public.site_audit_settings (
  client_id uuid primary key references public.clients (id) on delete cascade,
  start_url text not null check (start_url ~ '^https?://[^\s/$.?#].[^\s]*$' and length(start_url) <= 2048),
  max_pages integer not null default 500 check (max_pages between 10 and 5000),
  max_depth integer not null default 10 check (max_depth between 1 and 50),
  crawl_delay_ms integer not null default 250 check (crawl_delay_ms between 0 and 5000),
  user_agent text not null default 'seofied' check (user_agent in ('seofied', 'googlebot_smartphone', 'googlebot_desktop')),
  respect_robots boolean not null default true,
  include_subdomains boolean not null default false,
  check_external_links boolean not null default true,
  include_patterns text[] not null default '{}' check (cardinality(include_patterns) <= 50),
  exclude_patterns text[] not null default '{}' check (cardinality(exclude_patterns) <= 50),
  schedule text not null default 'manual' check (schedule in ('manual', 'weekly', 'monthly')),
  next_run_at timestamptz,
  ignored_checks text[] not null default '{}' check (cardinality(ignored_checks) <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function private.schedule_next_site_audit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' or new.schedule is distinct from old.schedule then
    new.next_run_at := case new.schedule
      when 'weekly' then now() + interval '7 days'
      when 'monthly' then now() + interval '1 month'
      else null
    end;
  end if;
  return new;
end;
$$;

drop trigger if exists schedule_next_site_audit on public.site_audit_settings;
create trigger schedule_next_site_audit before insert or update on public.site_audit_settings
for each row execute function private.schedule_next_site_audit();

drop trigger if exists touch_site_audit_settings on public.site_audit_settings;
create trigger touch_site_audit_settings before update on public.site_audit_settings
for each row execute function private.touch_updated_at();

alter table public.site_audit_settings enable row level security;

drop policy if exists site_audit_settings_select on public.site_audit_settings;
create policy site_audit_settings_select on public.site_audit_settings for select to authenticated
  using ((select private.is_client_member(client_id)));
drop policy if exists site_audit_settings_insert on public.site_audit_settings;
create policy site_audit_settings_insert on public.site_audit_settings for insert to authenticated
  with check ((select private.can_edit_client(client_id)));
drop policy if exists site_audit_settings_update on public.site_audit_settings;
create policy site_audit_settings_update on public.site_audit_settings for update to authenticated
  using ((select private.can_edit_client(client_id))) with check ((select private.can_edit_client(client_id)));

revoke all on public.site_audit_settings from anon, authenticated;
grant select on public.site_audit_settings to authenticated;
grant insert (client_id, start_url, max_pages, max_depth, crawl_delay_ms, user_agent, respect_robots, include_subdomains,
  check_external_links, include_patterns, exclude_patterns, schedule, ignored_checks) on public.site_audit_settings to authenticated;
grant update (start_url, max_pages, max_depth, crawl_delay_ms, user_agent, respect_robots, include_subdomains,
  check_external_links, include_patterns, exclude_patterns, schedule, ignored_checks) on public.site_audit_settings to authenticated;

-- Audits -----------------------------------------------------------------------------------------

create table if not exists public.site_audits (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  status text not null default 'running' check (status in ('running', 'completed', 'failed', 'cancelled')),
  trigger text not null check (trigger in ('manual', 'scheduled')),
  started_by uuid references auth.users (id) on delete set null,
  settings jsonb not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  last_progress_at timestamptz not null default now(),
  pages_crawled integer not null default 0 check (pages_crawled >= 0),
  pages_discovered integer not null default 0 check (pages_discovered >= 0),
  progress_message text not null default '' check (length(progress_message) <= 300),
  health_score smallint check (health_score between 0 and 100),
  error_count integer not null default 0,
  warning_count integer not null default 0,
  notice_count integer not null default 0,
  category_scores jsonb not null default '{}',
  page_speed_status text not null default 'pending' check (page_speed_status in ('pending', 'complete', 'unavailable')),
  page_speed_note text not null default '' check (length(page_speed_note) <= 300),
  stopped_early_reason text not null default '' check (length(stopped_early_reason) <= 300),
  failure_reason text not null default '' check (length(failure_reason) <= 500),
  worker_token_hash text check (worker_token_hash ~ '^[0-9a-f]{64}$'),
  worker_token_expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists site_audits_client_started_idx on public.site_audits (client_id, started_at desc);
create index if not exists site_audits_started_by_idx on public.site_audits (started_by);
create unique index if not exists site_audits_one_running_idx on public.site_audits (client_id) where status = 'running';

alter table public.site_audits enable row level security;
drop policy if exists site_audits_select on public.site_audits;
create policy site_audits_select on public.site_audits for select to authenticated
  using ((select private.is_client_member(client_id)));

revoke all on public.site_audits from anon, authenticated;
grant select (id, client_id, status, trigger, started_by, settings, started_at, finished_at, last_progress_at, pages_crawled,
  pages_discovered, progress_message, health_score, error_count, warning_count, notice_count, category_scores,
  page_speed_status, page_speed_note, stopped_early_reason, failure_reason, created_at) on public.site_audits to authenticated;

-- Results ----------------------------------------------------------------------------------------

-- One row per check per audit: how many pages it affects (all of them, even past the URL sample).
create table if not exists public.site_audit_checks (
  audit_id uuid not null references public.site_audits (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  check_key text not null check (check_key ~ '^[a-z][a-z0-9_]{1,60}$'),
  severity text not null check (severity in ('error', 'warning', 'notice')),
  category text not null check (category ~ '^[a-z][a-z_]{1,40}$'),
  affected_count integer not null check (affected_count > 0),
  primary key (audit_id, check_key)
);
create index if not exists site_audit_checks_client_idx on public.site_audit_checks (client_id);

-- The affected URLs for each check (capped per check by the worker).
create table if not exists public.site_audit_findings (
  id bigint generated always as identity primary key,
  audit_id uuid not null references public.site_audits (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  check_key text not null,
  url text not null check (length(url) <= 2048),
  detail text not null default '' check (length(detail) <= 500)
);
create index if not exists site_audit_findings_audit_check_idx on public.site_audit_findings (audit_id, check_key);
create index if not exists site_audit_findings_client_idx on public.site_audit_findings (client_id);

-- Every page the crawl reached.
create table if not exists public.site_audit_pages (
  audit_id uuid not null references public.site_audits (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  url text not null check (length(url) <= 2048),
  status_code smallint not null check (status_code between 0 and 999),
  depth smallint not null check (depth >= 0),
  content_type text not null default '',
  title text not null default '',
  meta_description text not null default '',
  h1 text not null default '',
  word_count integer not null default 0,
  response_ms integer not null default 0,
  html_bytes integer not null default 0,
  canonical_url text not null default '',
  redirect_url text not null default '',
  is_indexable boolean not null default true,
  inlinks integer not null default 0,
  outlinks integer not null default 0,
  error_count smallint not null default 0,
  warning_count smallint not null default 0,
  notice_count smallint not null default 0,
  primary key (audit_id, url)
);
create index if not exists site_audit_pages_client_idx on public.site_audit_pages (client_id);

-- PageSpeed Insights (lab + field data) for the key pages, per device.
create table if not exists public.site_audit_page_speed (
  audit_id uuid not null references public.site_audits (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  url text not null check (length(url) <= 2048),
  strategy text not null check (strategy in ('mobile', 'desktop')),
  performance_score smallint check (performance_score between 0 and 100),
  lab jsonb not null default '{}',
  field jsonb not null default '{}',
  opportunities jsonb not null default '[]',
  error text not null default '' check (length(error) <= 300),
  primary key (audit_id, url, strategy)
);
create index if not exists site_audit_page_speed_client_idx on public.site_audit_page_speed (client_id);

do $$
declare
  v_table text;
begin
  foreach v_table in array array['site_audit_checks', 'site_audit_findings', 'site_audit_pages', 'site_audit_page_speed'] loop
    execute format('alter table public.%I enable row level security', v_table);
    execute format('drop policy if exists %I on public.%I', v_table || '_select', v_table);
    execute format(
      'create policy %I on public.%I for select to authenticated using ((select private.is_client_member(client_id)))',
      v_table || '_select', v_table
    );
    execute format('revoke all on public.%I from anon, authenticated', v_table);
    execute format('grant select on public.%I to authenticated', v_table);
  end loop;
end;
$$;

-- Starting and stopping (as the signed-in editor) --------------------------------------------------

-- Audits whose worker stopped reporting (the server restarted) are closed so a new one can start.
create or replace function private.close_stalled_site_audits(p_client_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.site_audits
  set status = 'failed', finished_at = now(), worker_token_hash = null, worker_token_expires_at = null,
      failure_reason = 'The crawl stopped responding and was closed.'
  where client_id = p_client_id and status = 'running' and last_progress_at < now() - interval '10 minutes';
$$;

create or replace function private.open_site_audit(p_client_id uuid, p_trigger text, p_started_by uuid)
returns table (audit_id uuid, worker_token text, settings jsonb)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_settings public.site_audit_settings;
  v_token text := encode(extensions.gen_random_bytes(32), 'hex');
  v_audit_id uuid;
begin
  select * into v_settings from public.site_audit_settings s where s.client_id = p_client_id;
  if v_settings.client_id is null then
    raise exception 'Set up the site audit first.' using errcode = 'P0002';
  end if;
  perform private.close_stalled_site_audits(p_client_id);
  if exists (select 1 from public.site_audits a where a.client_id = p_client_id and a.status = 'running') then
    raise exception 'An audit is already running for this client.' using errcode = '55P03';
  end if;

  insert into public.site_audits (client_id, trigger, started_by, settings, worker_token_hash, worker_token_expires_at, progress_message)
  values (
    p_client_id, p_trigger, p_started_by,
    to_jsonb(v_settings) - 'created_at' - 'updated_at' - 'next_run_at',
    encode(extensions.digest(v_token, 'sha256'), 'hex'), now() + interval '2 hours', 'Starting the crawl…'
  )
  returning id into v_audit_id;

  if v_settings.schedule <> 'manual' then
    update public.site_audit_settings s
    set next_run_at = case v_settings.schedule when 'weekly' then now() + interval '7 days' else now() + interval '1 month' end
    where s.client_id = p_client_id;
  end if;

  return query select v_audit_id, v_token, to_jsonb(v_settings) - 'created_at' - 'updated_at' - 'next_run_at';
end;
$$;

create or replace function public.start_site_audit(p_client_id uuid)
returns table (audit_id uuid, worker_token text, settings jsonb)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null or not private.can_edit_client(p_client_id) then
    raise exception 'You can’t run audits for this client.' using errcode = '42501';
  end if;
  return query select * from private.open_site_audit(p_client_id, 'manual', (select auth.uid()));
end;
$$;

create or replace function public.cancel_site_audit(p_audit_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_client_id uuid;
begin
  select client_id into v_client_id from public.site_audits where id = p_audit_id;
  if v_client_id is null or (select auth.uid()) is null or not private.can_edit_client(v_client_id) then
    raise exception 'You can’t stop this audit.' using errcode = '42501';
  end if;
  update public.site_audits
  set status = 'cancelled', finished_at = now(), worker_token_hash = null, worker_token_expires_at = null, progress_message = 'Stopped.'
  where id = p_audit_id and status = 'running';
end;
$$;

-- The worker (holding the audit's token) -----------------------------------------------------------

create or replace function private.require_audit_worker(p_audit_id uuid, p_token text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_client_id uuid;
begin
  select client_id into v_client_id
  from public.site_audits
  where id = p_audit_id
    and status = 'running'
    and worker_token_expires_at > now()
    and worker_token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex');
  if v_client_id is null then
    raise exception 'This audit is no longer running.' using errcode = '42501';
  end if;
  return v_client_id;
end;
$$;

create or replace function public.site_audit_worker_progress(p_audit_id uuid, p_token text, p_pages_crawled integer, p_pages_discovered integer, p_message text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.require_audit_worker(p_audit_id, p_token);
  update public.site_audits
  set pages_crawled = greatest(0, p_pages_crawled), pages_discovered = greatest(0, p_pages_discovered),
      progress_message = left(coalesce(p_message, ''), 300), last_progress_at = now()
  where id = p_audit_id;
end;
$$;

create or replace function public.site_audit_worker_save_pages(p_audit_id uuid, p_token text, p_pages jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_client_id uuid := private.require_audit_worker(p_audit_id, p_token);
begin
  if jsonb_array_length(p_pages) > 1000 then
    raise exception 'Send at most 1000 pages at a time.' using errcode = '22023';
  end if;
  insert into public.site_audit_pages (audit_id, client_id, url, status_code, depth, content_type, title, meta_description, h1,
    word_count, response_ms, html_bytes, canonical_url, redirect_url, is_indexable, inlinks, outlinks, error_count, warning_count, notice_count)
  select p_audit_id, v_client_id, left(page ->> 'url', 2048), (page ->> 'statusCode')::smallint, (page ->> 'depth')::smallint,
    left(coalesce(page ->> 'contentType', ''), 200), left(coalesce(page ->> 'title', ''), 500), left(coalesce(page ->> 'metaDescription', ''), 1000),
    left(coalesce(page ->> 'h1', ''), 500), coalesce((page ->> 'wordCount')::integer, 0), coalesce((page ->> 'responseMs')::integer, 0),
    coalesce((page ->> 'htmlBytes')::integer, 0), left(coalesce(page ->> 'canonicalUrl', ''), 2048), left(coalesce(page ->> 'redirectUrl', ''), 2048),
    coalesce((page ->> 'isIndexable')::boolean, true), coalesce((page ->> 'inlinks')::integer, 0), coalesce((page ->> 'outlinks')::integer, 0),
    coalesce((page ->> 'errorCount')::smallint, 0), coalesce((page ->> 'warningCount')::smallint, 0), coalesce((page ->> 'noticeCount')::smallint, 0)
  from jsonb_array_elements(p_pages) as entries(page)
  on conflict (audit_id, url) do nothing;
end;
$$;

create or replace function public.site_audit_worker_save_checks(p_audit_id uuid, p_token text, p_checks jsonb, p_findings jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_client_id uuid := private.require_audit_worker(p_audit_id, p_token);
begin
  if jsonb_array_length(p_findings) > 5000 then
    raise exception 'Send at most 5000 findings at a time.' using errcode = '22023';
  end if;
  insert into public.site_audit_checks (audit_id, client_id, check_key, severity, category, affected_count)
  select p_audit_id, v_client_id, item ->> 'checkKey', item ->> 'severity', item ->> 'category', (item ->> 'affectedCount')::integer
  from jsonb_array_elements(p_checks) as entries(item)
  on conflict (audit_id, check_key) do update set affected_count = excluded.affected_count;

  insert into public.site_audit_findings (audit_id, client_id, check_key, url, detail)
  select p_audit_id, v_client_id, item ->> 'checkKey', left(item ->> 'url', 2048), left(coalesce(item ->> 'detail', ''), 500)
  from jsonb_array_elements(p_findings) as entries(item);
end;
$$;

create or replace function public.site_audit_worker_save_page_speed(p_audit_id uuid, p_token text, p_results jsonb, p_status text, p_note text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_client_id uuid := private.require_audit_worker(p_audit_id, p_token);
begin
  insert into public.site_audit_page_speed (audit_id, client_id, url, strategy, performance_score, lab, field, opportunities, error)
  select p_audit_id, v_client_id, left(item ->> 'url', 2048), item ->> 'strategy', (item ->> 'performanceScore')::smallint,
    coalesce(item -> 'lab', '{}'), coalesce(item -> 'field', '{}'), coalesce(item -> 'opportunities', '[]'), left(coalesce(item ->> 'error', ''), 300)
  from jsonb_array_elements(p_results) as entries(item)
  on conflict (audit_id, url, strategy) do nothing;
  update public.site_audits set page_speed_status = p_status, page_speed_note = left(coalesce(p_note, ''), 300) where id = p_audit_id;
end;
$$;

create or replace function public.site_audit_worker_finish(p_audit_id uuid, p_token text, p_summary jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_client_id uuid := private.require_audit_worker(p_audit_id, p_token);
  v_score smallint := (p_summary ->> 'healthScore')::smallint;
begin
  update public.site_audits
  set status = 'completed', finished_at = now(), last_progress_at = now(), worker_token_hash = null, worker_token_expires_at = null,
      health_score = v_score,
      pages_crawled = (p_summary ->> 'pagesCrawled')::integer,
      pages_discovered = (p_summary ->> 'pagesDiscovered')::integer,
      error_count = (p_summary ->> 'errorCount')::integer,
      warning_count = (p_summary ->> 'warningCount')::integer,
      notice_count = (p_summary ->> 'noticeCount')::integer,
      category_scores = coalesce(p_summary -> 'categoryScores', '{}'),
      stopped_early_reason = left(coalesce(p_summary ->> 'stoppedEarlyReason', ''), 300),
      progress_message = 'Done.'
  where id = p_audit_id;
  update public.clients set health_score = v_score where id = v_client_id;
end;
$$;

create or replace function public.site_audit_worker_fail(p_audit_id uuid, p_token text, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.require_audit_worker(p_audit_id, p_token);
  update public.site_audits
  set status = 'failed', finished_at = now(), worker_token_hash = null, worker_token_expires_at = null,
      failure_reason = left(coalesce(p_reason, 'The crawl failed.'), 500), progress_message = 'Failed.'
  where id = p_audit_id;
end;
$$;

-- Scheduled audits (the app's cron job, holding the job secret) ------------------------------------

-- Hashes of secrets the app's background jobs present. Set outside migrations; never readable.
create table if not exists private.job_secrets (
  name text primary key check (name ~ '^[a-z_]{3,40}$'),
  secret_hash text not null check (secret_hash ~ '^[0-9a-f]{64}$'),
  updated_at timestamptz not null default now()
);
alter table private.job_secrets enable row level security;
revoke all on private.job_secrets from public, anon, authenticated;

create or replace function public.claim_scheduled_site_audit(p_job_secret text)
returns table (audit_id uuid, worker_token text, settings jsonb)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_client_id uuid;
begin
  if not exists (
    select 1 from private.job_secrets
    where name = 'cron' and secret_hash = encode(extensions.digest(coalesce(p_job_secret, ''), 'sha256'), 'hex')
  ) then
    raise exception 'Not allowed.' using errcode = '42501';
  end if;

  select s.client_id into v_client_id
  from public.site_audit_settings s
  where s.schedule <> 'manual' and s.next_run_at <= now()
    and not exists (select 1 from public.site_audits a where a.client_id = s.client_id and a.status = 'running' and a.last_progress_at >= now() - interval '10 minutes')
  order by s.next_run_at
  limit 1
  for update skip locked;

  if v_client_id is null then
    return;
  end if;
  return query select * from private.open_site_audit(v_client_id, 'scheduled', null);
end;
$$;

-- Grants ----------------------------------------------------------------------------------------

revoke all on function private.schedule_next_site_audit() from public;
revoke all on function private.close_stalled_site_audits(uuid) from public;
revoke all on function private.open_site_audit(uuid, text, uuid) from public;
revoke all on function private.require_audit_worker(uuid, text) from public;

revoke all on function public.start_site_audit(uuid) from public, anon;
grant execute on function public.start_site_audit(uuid) to authenticated;
revoke all on function public.cancel_site_audit(uuid) from public, anon;
grant execute on function public.cancel_site_audit(uuid) to authenticated;

-- The worker and the cron job run without a session (anon); the token or secret is the credential.
revoke all on function public.site_audit_worker_progress(uuid, text, integer, integer, text) from public;
revoke all on function public.site_audit_worker_save_pages(uuid, text, jsonb) from public;
revoke all on function public.site_audit_worker_save_checks(uuid, text, jsonb, jsonb) from public;
revoke all on function public.site_audit_worker_save_page_speed(uuid, text, jsonb, text, text) from public;
revoke all on function public.site_audit_worker_finish(uuid, text, jsonb) from public;
revoke all on function public.site_audit_worker_fail(uuid, text, text) from public;
revoke all on function public.claim_scheduled_site_audit(text) from public;
grant execute on function public.site_audit_worker_progress(uuid, text, integer, integer, text) to anon, authenticated;
grant execute on function public.site_audit_worker_save_pages(uuid, text, jsonb) to anon, authenticated;
grant execute on function public.site_audit_worker_save_checks(uuid, text, jsonb, jsonb) to anon, authenticated;
grant execute on function public.site_audit_worker_save_page_speed(uuid, text, jsonb, text, text) to anon, authenticated;
grant execute on function public.site_audit_worker_finish(uuid, text, jsonb) to anon, authenticated;
grant execute on function public.site_audit_worker_fail(uuid, text, text) to anon, authenticated;
grant execute on function public.claim_scheduled_site_audit(text) to anon;
