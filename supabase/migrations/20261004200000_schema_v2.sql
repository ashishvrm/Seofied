-- Seofied schema v2.
--
-- Rebuilds the public schema with real types: enums instead of free text, dates and timestamps
-- instead of display strings ("2h ago", "Oct 4"), audit timestamps on every editable table,
-- per-client access scoping for team members, hashed API keys, encrypted bring-your-own AI keys,
-- notifications, agent approvals and an audit trail.
--
-- Data layers:
--   tenancy ............ workspaces, members, team directory, clients and their sites
--   workflow ........... rows people create and edit (tasks, content, alerts, listings…)
--   analytics snapshots  client_datasets / workspace_datasets — typed JSON documents imported
--                        from GA4, Search Console, rank tracking, crawlers and AI tracking
--   settings ........... small typed key/value documents per client, workspace or user
--
-- All previous data was generated sample data and is re-created by supabase/seed.sql.

-- ---------------------------------------------------------------------------
-- Drop v1
-- ---------------------------------------------------------------------------
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.replace_rows(text, uuid, jsonb);
do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public'
  loop
    execute format('drop table if exists public.%I cascade', t);
  end loop;
end $$;
drop function if exists private.is_workspace_member(uuid);
drop function if exists private.is_workspace_admin(uuid);
drop function if exists private.is_client_member(uuid);
drop function if exists private.can_edit_client(uuid);
drop function if exists private.can_edit_workspace(uuid);
drop function if exists private.handle_new_user();

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.workspace_role as enum ('client_viewer', 'analyst', 'strategist', 'admin');
create type public.client_scope as enum ('all', 'selected');
create type public.team_member_status as enum ('invited', 'active', 'suspended');
create type public.app_screen as enum (
  'portfolio', 'overview', 'dashboard', 'pages', 'keywords', 'rankings', 'ai', 'competitors', 'audit', 'links', 'ads',
  'local', 'citations', 'gbp', 'tasks', 'writer', 'content', 'reports', 'alerts', 'agents', 'analytics', 'settings'
);
create type public.task_priority as enum ('urgent', 'high', 'medium', 'low');
create type public.alert_severity as enum ('urgent', 'high', 'medium', 'good_news');
create type public.content_stage as enum ('idea', 'brief_ready', 'drafting', 'in_review', 'published');
create type public.issue_severity as enum ('urgent', 'high', 'medium', 'low');
create type public.issue_status as enum ('open', 'in_progress', 'fixed', 'ignored');
create type public.tracking_device as enum ('desktop', 'mobile', 'both');
create type public.check_frequency as enum ('daily', 'weekly', 'monthly');
create type public.listing_kind as enum ('clinic', 'department', 'practitioner');
create type public.listing_status as enum ('verified', 'pending_verification', 'suspended');
create type public.post_type as enum ('update', 'offer', 'event');
create type public.post_status as enum ('draft', 'scheduled', 'published');
create type public.reply_action as enum ('post_automatically', 'draft_for_approval', 'alert_and_draft');
create type public.reply_tone as enum ('warm', 'formal', 'brief');
create type public.campaign_status as enum ('draft', 'in_progress', 'complete');
create type public.citation_campaign_type as enum ('build', 'clean_up', 'aggregators');
create type public.outreach_stage as enum ('prospect', 'contacted', 'replied', 'negotiating', 'won');
create type public.report_cadence as enum ('weekly', 'monthly', 'quarterly');
create type public.report_format as enum ('pdf', 'live_link', 'slides');
create type public.report_status as enum ('draft', 'scheduled', 'sent');
create type public.agent_mode as enum ('act', 'ask_first', 'suggest');
create type public.approval_status as enum ('pending', 'approved', 'rejected');
create type public.ai_provider as enum ('seofied', 'claude', 'openai', 'perplexity', 'gemini', 'azure', 'bedrock', 'mistral');
create type public.ai_job as enum ('copilot', 'research', 'writing', 'replies', 'narratives', 'agents');

-- ---------------------------------------------------------------------------
-- Shared trigger: keeps updated_at current.
-- ---------------------------------------------------------------------------
create or replace function private.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Tenancy
-- ---------------------------------------------------------------------------
create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 120),
  plan text not null default 'Enterprise',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (length(full_name) <= 120),
  job_title text not null default '' check (length(job_title) <= 120),
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Who can sign in to a workspace and what they may do. Kept in sync from team_members.
create table public.workspace_members (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.workspace_role not null default 'analyst',
  client_scope public.client_scope not null default 'all',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);
create index workspace_members_user_idx on public.workspace_members (user_id);

-- The team directory admins manage: everyone invited or active, linked to a user once they join.
create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  full_name text not null check (length(trim(full_name)) between 1 and 120),
  email text not null check (email = lower(email) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  role public.workspace_role not null default 'analyst',
  client_scope public.client_scope not null default 'all',
  status public.team_member_status not null default 'invited',
  invited_at timestamptz not null default now(),
  last_active_at timestamptz,
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, email)
);
create index team_members_user_idx on public.team_members (user_id);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 120),
  industry text not null default '',
  primary_domain text check (primary_domain ~ '^[a-z0-9.-]+\.[a-z]{2,}$'),
  markets text[] not null default '{}',
  status_note text not null default '',
  attention_level smallint not null default 0 check (attention_level between 0 and 3),
  -- Latest snapshot metrics, denormalised for the portfolio listing.
  sites_count smallint not null default 1 check (sites_count >= 0),
  visibility_score numeric(5, 2) not null default 0,
  visibility_change numeric(5, 2) not null default 0,
  page_one_keywords int not null default 0 check (page_one_keywords >= 0),
  health_score smallint not null default 0 check (health_score between 0 and 100),
  ai_share smallint not null default 0 check (ai_share between 0 and 100),
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index clients_workspace_idx on public.clients (workspace_id);

-- Clients a "selected"-scope team member may see.
create table public.team_member_clients (
  team_member_id uuid not null references public.team_members (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  primary key (team_member_id, client_id)
);
create index team_member_clients_client_idx on public.team_member_clients (client_id);

create table public.client_sites (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  domain text not null check (domain ~ '^[a-z0-9.-]+\.[a-z]{2,}$'),
  label text not null default '',
  position int not null default 0,
  created_at timestamptz not null default now(),
  unique (client_id, domain)
);

create table public.client_competitors (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  domain text not null check (domain ~ '^[a-z0-9.-]+\.[a-z]{2,}$'),
  keyword_overlap_percent smallint check (keyword_overlap_percent between 0 and 100),
  position int not null default 0,
  created_at timestamptz not null default now(),
  unique (client_id, domain)
);

create table public.client_topics (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  name text not null,
  keyword_count int not null default 0 check (keyword_count >= 0),
  position int not null default 0,
  created_at timestamptz not null default now(),
  unique (client_id, name)
);

-- ---------------------------------------------------------------------------
-- Analytics snapshots and settings
-- ---------------------------------------------------------------------------
create table public.client_datasets (
  client_id uuid not null references public.clients (id) on delete cascade,
  key text not null check (key ~ '^[a-z][a-zA-Z0-9]*(\.[a-z][a-zA-Z0-9]*)+$'),
  data jsonb not null,
  source text not null default 'sample',
  refreshed_at timestamptz not null default now(),
  primary key (client_id, key)
);

create table public.workspace_datasets (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  key text not null check (key ~ '^[a-z][a-zA-Z0-9]*(\.[a-z][a-zA-Z0-9]*)+$'),
  data jsonb not null,
  source text not null default 'sample',
  refreshed_at timestamptz not null default now(),
  primary key (workspace_id, key)
);

create table public.client_settings (
  client_id uuid not null references public.clients (id) on delete cascade,
  key text not null,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (client_id, key)
);

create table public.workspace_settings (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  key text not null,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (workspace_id, key)
);

create table public.user_settings (
  user_id uuid not null references auth.users (id) on delete cascade,
  key text not null,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

-- ---------------------------------------------------------------------------
-- Workspace administration
-- ---------------------------------------------------------------------------
create table public.api_keys (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 80),
  key_prefix text not null,
  key_hash text not null unique,
  created_by uuid references auth.users (id) on delete set null,
  last_used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index api_keys_workspace_idx on public.api_keys (workspace_id);

create table public.integrations (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  provider_key text not null check (provider_key ~ '^[a-z0-9_]+$'),
  connected boolean not null default false,
  status_detail text not null default '',
  connected_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (workspace_id, provider_key)
);

-- Bring-your-own AI keys are encrypted by the server (AES-256-GCM) before storage; the database
-- only ever holds ciphertext and a short hint for display.
create table public.ai_provider_settings (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  provider public.ai_provider not null,
  enabled boolean not null default false,
  key_hint text not null default '',
  encrypted_key text,
  monthly_spend_cents int not null default 0 check (monthly_spend_cents >= 0),
  updated_at timestamptz not null default now(),
  primary key (workspace_id, provider)
);

create table public.ai_job_routing (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  job public.ai_job not null,
  provider public.ai_provider not null,
  updated_at timestamptz not null default now(),
  primary key (workspace_id, job)
);

create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  client_id uuid references public.clients (id) on delete set null,
  actor_user_id uuid references auth.users (id) on delete set null,
  actor_label text not null,
  action text not null check (length(action) between 1 and 300),
  occurred_at timestamptz not null default now()
);
create index audit_events_workspace_time_idx on public.audit_events (workspace_id, occurred_at desc);
create index audit_events_client_idx on public.audit_events (client_id);
create index audit_events_actor_idx on public.audit_events (actor_user_id);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  client_id uuid references public.clients (id) on delete cascade,
  title text not null,
  source_label text not null default '',
  target_screen public.app_screen not null default 'overview',
  accent text not null default 'chart-2',
  created_at timestamptz not null default now()
);
create index notifications_workspace_time_idx on public.notifications (workspace_id, created_at desc);
create index notifications_client_idx on public.notifications (client_id);

create table public.notification_reads (
  notification_id uuid not null references public.notifications (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (notification_id, user_id)
);
create index notification_reads_user_idx on public.notification_reads (user_id);

-- ---------------------------------------------------------------------------
-- Client workflow
-- ---------------------------------------------------------------------------
create table public.tracked_keywords (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  keyword text not null check (length(trim(keyword)) between 1 and 200),
  tags text[] not null default '{}',
  location text not null default 'United States',
  device public.tracking_device not null default 'both',
  frequency public.check_frequency not null default 'daily',
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index tracked_keywords_unique_idx on public.tracked_keywords (client_id, lower(keyword), location, device);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 300),
  area public.app_screen not null,
  assignee_name text not null default '',
  due_date date,
  priority public.task_priority not null default 'medium',
  completed_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tasks_client_idx on public.tasks (client_id);
create index tasks_created_by_idx on public.tasks (created_by);

create table public.alerts (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  title text not null,
  message text not null default '',
  severity public.alert_severity not null default 'medium',
  target_screen public.app_screen not null default 'overview',
  action_label text not null default 'Open',
  occurred_at timestamptz not null default now(),
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index alerts_client_time_idx on public.alerts (client_id, occurred_at desc);

create table public.alert_rules (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  condition text not null check (length(trim(condition)) between 1 and 300),
  channel text not null default '',
  enabled boolean not null default true,
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index alert_rules_client_idx on public.alert_rules (client_id);

create table public.content_items (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 300),
  target_keyword text not null default '',
  stage public.content_stage not null default 'idea',
  owner_name text not null default '',
  quality_score smallint check (quality_score between 0 and 100),
  source text not null default '',
  monthly_searches int check (monthly_searches >= 0),
  topic text not null default '',
  due_date date,
  body_html text,
  published_at timestamptz,
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index content_items_client_idx on public.content_items (client_id);

create table public.site_issues (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  issue_key text not null,
  title text not null,
  technical_name text not null default '',
  severity public.issue_severity not null,
  status public.issue_status not null default 'open',
  affected_pages int not null default 0 check (affected_pages >= 0),
  monthly_visits_at_risk int not null default 0 check (monthly_visits_at_risk >= 0),
  health_points smallint not null default 0,
  effort_label text not null default '',
  location text not null default '',
  explanation text not null default '',
  fix_steps text[] not null default '{}',
  sample_urls text[] not null default '{}',
  fix_snippet text not null default '',
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (client_id, issue_key)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  author_name text not null,
  rating smallint not null check (rating between 1 and 5),
  platform text not null default 'Google',
  location_name text not null default '',
  body text not null default '',
  posted_at timestamptz not null,
  reply_text text,
  replied_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index reviews_client_time_idx on public.reviews (client_id, posted_at desc);

create table public.business_listings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 200),
  kind public.listing_kind not null default 'clinic',
  location_name text not null default '',
  address text not null default '',
  status public.listing_status not null default 'pending_verification',
  rating numeric(2, 1) not null default 0 check (rating between 0 and 5),
  review_count int not null default 0 check (review_count >= 0),
  health_score smallint not null default 0 check (health_score between 0 and 100),
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index business_listings_client_idx on public.business_listings (client_id);

create table public.review_reply_rules (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 200),
  star_ratings smallint[] not null default '{}',
  keywords text[] not null default '{}',
  platforms text not null default 'All platforms',
  action public.reply_action not null default 'draft_for_approval',
  tone public.reply_tone not null default 'warm',
  delay_label text not null default '2 hours',
  enabled boolean not null default true,
  replies_sent int not null default 0 check (replies_sent >= 0),
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index review_reply_rules_client_idx on public.review_reply_rules (client_id);

create table public.business_posts (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 300),
  post_type public.post_type not null default 'update',
  location_name text not null default 'All locations',
  status public.post_status not null default 'draft',
  scheduled_for timestamptz,
  published_at timestamptz,
  views int check (views >= 0),
  clicks int check (clicks >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index business_posts_client_idx on public.business_posts (client_id);

create table public.citation_campaigns (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 200),
  location_name text not null default '',
  campaign_type public.citation_campaign_type not null default 'build',
  live_count int not null default 0 check (live_count >= 0),
  submitted_count int not null default 0 check (submitted_count >= 0),
  total_count int not null default 0 check (total_count >= 0),
  status public.campaign_status not null default 'draft',
  owner_initials text not null default '',
  due_date date,
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index citation_campaigns_client_idx on public.citation_campaigns (client_id);

create table public.outreach_prospects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  domain text not null,
  contact text not null default '',
  authority smallint not null default 0 check (authority between 0 and 100),
  stage public.outreach_stage not null default 'prospect',
  campaign_name text not null default '',
  last_activity text not null default '',
  last_activity_at timestamptz not null default now(),
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index outreach_prospects_client_idx on public.outreach_prospects (client_id);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 200),
  template text not null default 'Executive',
  period text not null default 'month' check (period in ('month', 'quarter', 'ytd', 'custom')),
  status public.report_status not null default 'draft',
  sections text[] not null default '{}',
  narrative text,
  scheduled_for timestamptz,
  sent_at timestamptz,
  open_count int not null default 0 check (open_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index reports_client_idx on public.reports (client_id);

create table public.report_schedules (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  cadence public.report_cadence not null default 'monthly',
  format public.report_format not null default 'pdf',
  recipients text[] not null default '{}',
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index report_schedules_client_idx on public.report_schedules (client_id);

create table public.agents (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  agent_key text not null check (agent_key ~ '^[a-z_]+$'),
  name text not null,
  description text not null default '',
  schedule_label text not null default '',
  mode public.agent_mode not null default 'ask_first',
  enabled boolean not null default true,
  last_run_at timestamptz,
  last_run_summary text not null default '',
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (client_id, agent_key)
);

create table public.agent_approvals (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  agent_id uuid not null references public.agents (id) on delete cascade,
  title text not null,
  detail text not null default '',
  status public.approval_status not null default 'pending',
  decided_by uuid references auth.users (id) on delete set null,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index agent_approvals_client_idx on public.agent_approvals (client_id);
create index agent_approvals_agent_idx on public.agent_approvals (agent_id);
create index agent_approvals_decided_by_idx on public.agent_approvals (decided_by);

create table public.agent_activity (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  agent_id uuid not null references public.agents (id) on delete cascade,
  summary text not null,
  occurred_at timestamptz not null default now()
);
create index agent_activity_client_time_idx on public.agent_activity (client_id, occurred_at desc);
create index agent_activity_agent_idx on public.agent_activity (agent_id);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  for t in
    select c.table_name from information_schema.columns c
    where c.table_schema = 'public' and c.column_name = 'updated_at'
  loop
    execute format('create trigger touch_updated_at before update on public.%I for each row execute function private.touch_updated_at()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Access helpers (private schema: not callable through the API)
-- ---------------------------------------------------------------------------
create or replace function private.is_workspace_member(target_workspace_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = target_workspace_id and wm.user_id = (select auth.uid())
  );
$$;

create or replace function private.is_workspace_admin(target_workspace_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = target_workspace_id and wm.user_id = (select auth.uid()) and wm.role = 'admin'
  );
$$;

create or replace function private.can_edit_workspace(target_workspace_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = target_workspace_id and wm.user_id = (select auth.uid()) and wm.role <> 'client_viewer'
  );
$$;

-- A member sees a client when their scope is "all", or the client was granted to them.
create or replace function private.is_client_member(target_client_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.clients cl
    join public.workspace_members wm on wm.workspace_id = cl.workspace_id and wm.user_id = (select auth.uid())
    where cl.id = target_client_id
      and (
        wm.client_scope = 'all'
        or exists (
          select 1
          from public.team_members tm
          join public.team_member_clients tmc on tmc.team_member_id = tm.id
          where tm.workspace_id = cl.workspace_id and tm.user_id = (select auth.uid()) and tmc.client_id = cl.id
        )
      )
  );
$$;

create or replace function private.can_edit_client(target_client_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select private.is_client_member(target_client_id)
     and exists (
       select 1 from public.clients cl
       join public.workspace_members wm on wm.workspace_id = cl.workspace_id and wm.user_id = (select auth.uid())
       where cl.id = target_client_id and wm.role <> 'client_viewer'
     );
$$;

create or replace function private.workspace_of_client(target_client_id uuid)
returns uuid language sql stable security definer set search_path = '' as $$
  select workspace_id from public.clients where id = target_client_id;
$$;

revoke all on all functions in schema private from public;
grant execute on function private.is_workspace_member(uuid) to authenticated;
grant execute on function private.is_workspace_admin(uuid) to authenticated;
grant execute on function private.can_edit_workspace(uuid) to authenticated;
grant execute on function private.is_client_member(uuid) to authenticated;
grant execute on function private.can_edit_client(uuid) to authenticated;
grant execute on function private.workspace_of_client(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public'
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

create policy workspaces_select on public.workspaces for select to authenticated using ((select private.is_workspace_member(id)));
create policy workspaces_update on public.workspaces for update to authenticated
  using ((select private.is_workspace_admin(id))) with check ((select private.is_workspace_admin(id)));

create policy profiles_select on public.profiles for select to authenticated using (
  user_id = (select auth.uid())
  or exists (
    select 1 from public.workspace_members mine
    join public.workspace_members theirs on theirs.workspace_id = mine.workspace_id
    where mine.user_id = (select auth.uid()) and theirs.user_id = profiles.user_id
  )
);
create policy profiles_insert on public.profiles for insert to authenticated with check (user_id = (select auth.uid()));
create policy profiles_update on public.profiles for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy user_settings_all on public.user_settings for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Membership rows change only through the team_members sync trigger (security definer).
create policy workspace_members_select on public.workspace_members for select to authenticated using ((select private.is_workspace_member(workspace_id)));

create policy clients_select on public.clients for select to authenticated using ((select private.is_client_member(id)));
create policy clients_insert on public.clients for insert to authenticated with check ((select private.can_edit_workspace(workspace_id)));
create policy clients_update on public.clients for update to authenticated
  using ((select private.can_edit_client(id))) with check ((select private.can_edit_client(id)));
create policy clients_delete on public.clients for delete to authenticated using ((select private.is_workspace_admin(workspace_id)));

create policy team_member_clients_select on public.team_member_clients for select to authenticated
  using ((select private.is_workspace_member(private.workspace_of_client(client_id))));
create policy team_member_clients_insert on public.team_member_clients for insert to authenticated
  with check ((select private.is_workspace_admin(private.workspace_of_client(client_id))) or (select private.can_edit_client(client_id)));
create policy team_member_clients_delete on public.team_member_clients for delete to authenticated
  using ((select private.is_workspace_admin(private.workspace_of_client(client_id))) or (select private.can_edit_client(client_id)));

-- Workspace administration: members read, admins write.
do $$
declare t text;
begin
  foreach t in array array['workspace_datasets', 'workspace_settings', 'api_keys', 'integrations', 'ai_provider_settings', 'ai_job_routing']
  loop
    execute format('create policy %I on public.%I for select to authenticated using ((select private.is_workspace_member(workspace_id)))', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select private.is_workspace_admin(workspace_id)))', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select private.is_workspace_admin(workspace_id))) with check ((select private.is_workspace_admin(workspace_id)))', t || '_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using ((select private.is_workspace_admin(workspace_id)))', t || '_delete', t);
  end loop;
end $$;

-- The team directory: members read; admins manage; editors may invite client viewers when they
-- share a client (never anyone with wider access than that).
create policy team_members_select on public.team_members for select to authenticated using ((select private.is_workspace_member(workspace_id)));
create policy team_members_insert on public.team_members for insert to authenticated with check (
  (select private.is_workspace_admin(workspace_id))
  or ((select private.can_edit_workspace(workspace_id)) and role = 'client_viewer' and client_scope = 'selected')
);
create policy team_members_update on public.team_members for update to authenticated
  using ((select private.is_workspace_admin(workspace_id))) with check ((select private.is_workspace_admin(workspace_id)));
create policy team_members_delete on public.team_members for delete to authenticated using ((select private.is_workspace_admin(workspace_id)));

-- Audit trail: admins read; members append entries attributed to themselves.
create policy audit_events_select on public.audit_events for select to authenticated using ((select private.is_workspace_admin(workspace_id)));
create policy audit_events_insert on public.audit_events for insert to authenticated
  with check ((select private.is_workspace_member(workspace_id)) and actor_user_id = (select auth.uid()));

-- Notifications: visible to members who can see the related client (or all members when workspace-wide).
create policy notifications_select on public.notifications for select to authenticated using (
  (select private.is_workspace_member(workspace_id)) and (client_id is null or (select private.is_client_member(client_id)))
);
create policy notification_reads_all on public.notification_reads for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Client-scoped data: members read, editors write.
do $$
declare t text;
begin
  foreach t in array array[
    'client_sites', 'client_competitors', 'client_topics', 'client_datasets', 'client_settings', 'tracked_keywords', 'tasks',
    'alerts', 'alert_rules', 'content_items', 'site_issues', 'reviews', 'business_listings', 'review_reply_rules', 'business_posts',
    'citation_campaigns', 'outreach_prospects', 'reports', 'report_schedules', 'agents', 'agent_approvals', 'agent_activity'
  ]
  loop
    execute format('create policy %I on public.%I for select to authenticated using ((select private.is_client_member(client_id)))', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select private.can_edit_client(client_id)))', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select private.can_edit_client(client_id))) with check ((select private.can_edit_client(client_id)))', t || '_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using ((select private.can_edit_client(client_id)))', t || '_delete', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Team directory: normalise emails and link people who already have an account.
-- ---------------------------------------------------------------------------
create or replace function private.prepare_team_member()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.email := lower(trim(new.email));
  if tg_op = 'INSERT' then
    new.user_id := (select u.id from auth.users u where lower(u.email) = new.email limit 1);
  end if;
  return new;
end;
$$;
create trigger prepare_team_member before insert or update of email on public.team_members
  for each row execute function private.prepare_team_member();

-- ---------------------------------------------------------------------------
-- Team directory → membership sync
-- ---------------------------------------------------------------------------
-- When an admin changes a joined person's role or client scope, their access changes with it;
-- suspending someone removes their access.
create or replace function private.sync_workspace_member()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.user_id is null then
    return new;
  end if;
  if new.status = 'suspended' then
    delete from public.workspace_members where workspace_id = new.workspace_id and user_id = new.user_id;
  else
    insert into public.workspace_members (workspace_id, user_id, role, client_scope)
    values (new.workspace_id, new.user_id, new.role, new.client_scope)
    on conflict (workspace_id, user_id) do update set role = excluded.role, client_scope = excluded.client_scope;
  end if;
  return new;
end;
$$;
create trigger sync_workspace_member after insert or update of role, client_scope, status, user_id on public.team_members
  for each row execute function private.sync_workspace_member();

create or replace function private.remove_workspace_member()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.user_id is not null then
    delete from public.workspace_members where workspace_id = old.workspace_id and user_id = old.user_id;
  end if;
  return old;
end;
$$;
create trigger remove_workspace_member after delete on public.team_members
  for each row execute function private.remove_workspace_member();

-- ---------------------------------------------------------------------------
-- Signup: anyone who signs up with an email on a team list joins that workspace.
-- ---------------------------------------------------------------------------
create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (user_id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (user_id) do nothing;

  -- Linking the directory row fires sync_workspace_member, which grants access.
  update public.team_members
     set user_id = new.id,
         status = case when status = 'invited' then 'active'::public.team_member_status else status end,
         last_active_at = now()
   where email = lower(new.email) and user_id is null;
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

revoke all on function private.touch_updated_at() from public;
revoke all on function private.prepare_team_member() from public;
revoke all on function private.sync_workspace_member() from public;
revoke all on function private.remove_workspace_member() from public;
revoke all on function private.handle_new_user() from public;
