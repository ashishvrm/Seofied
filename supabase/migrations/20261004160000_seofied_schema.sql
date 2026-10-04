-- Seofied core schema.
--
-- Workspaces (agencies or in-house teams) own clients; clients own everything that is
-- reported on or managed. Access is granted through workspace_users (one row per signed-in
-- person). Anything the UI edits as a list lives in its own table; read-only analytics
-- snapshots (imported from GA4, Search Console, crawlers, rank trackers…) live in
-- client_datasets / workspace_datasets as JSON, keyed by dataset name.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tenancy
-- ---------------------------------------------------------------------------
create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  plan text not null default 'Enterprise',
  created_at timestamptz not null default now()
);

create table public.workspace_users (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'Analyst' check (role in ('Client viewer', 'Analyst', 'Strategist', 'Admin')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);
create index workspace_users_user_idx on public.workspace_users (user_id);

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  title text not null default '',
  updated_at timestamptz not null default now()
);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null,
  industry text not null default '',
  sites_count int not null default 1,
  visibility numeric not null default 0,
  visibility_delta numeric not null default 0,
  page_one_keywords int not null default 0,
  health int not null default 0,
  ai_share int not null default 0,
  attention_level int not null default 0,
  status_note text not null default '',
  primary_domain text,
  position int not null default 0,
  created_at timestamptz not null default now()
);
create index clients_workspace_idx on public.clients (workspace_id);

create table public.client_domains (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  domain text not null,
  label text not null default '',
  position int not null default 0
);

create table public.client_competitors (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  domain text not null,
  overlap text not null default '',
  position int not null default 0
);

create table public.client_topics (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  name text not null,
  keyword_count int not null default 0,
  position int not null default 0
);

-- ---------------------------------------------------------------------------
-- Datasets and small settings
-- ---------------------------------------------------------------------------
create table public.workspace_datasets (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  key text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (workspace_id, key)
);

create table public.client_datasets (
  client_id uuid not null references public.clients (id) on delete cascade,
  key text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (client_id, key)
);

-- Per-client settings the UI changes (local grid setup, report layouts, dashboard sections…).
create table public.client_settings (
  client_id uuid not null references public.clients (id) on delete cascade,
  key text not null,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (client_id, key)
);

-- Workspace-wide settings (security policy, session length, white-label brand, AI budget…).
create table public.workspace_settings (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  key text not null,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (workspace_id, key)
);

-- Personal preferences (theme, notification matrix).
create table public.user_settings (
  user_id uuid not null references auth.users (id) on delete cascade,
  key text not null,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

-- ---------------------------------------------------------------------------
-- Workspace-level lists
-- ---------------------------------------------------------------------------
create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null,
  email text not null,
  role text not null,
  access_label text not null default '',
  last_active_label text not null default '—',
  status text not null default 'Invited' check (status in ('Active', 'Invited', 'Suspended')),
  position int not null default 0
);
create index team_members_workspace_idx on public.team_members (workspace_id);
create index team_members_email_idx on public.team_members (lower(email));

create table public.api_keys (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null,
  masked_key text not null,
  meta_label text not null default '',
  position int not null default 0
);

create table public.integrations (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null,
  connected boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (workspace_id, name)
);

create table public.ai_providers (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  provider text not null,
  name text not null,
  description text not null default '',
  masked_key text not null default '',
  enabled boolean not null default false,
  position int not null default 0,
  primary key (workspace_id, provider)
);

create table public.ai_job_routing (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  job text not null,
  provider text not null,
  primary key (workspace_id, job)
);

-- ---------------------------------------------------------------------------
-- Client-level lists
-- ---------------------------------------------------------------------------
create table public.tracked_keywords (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  keyword text not null,
  tags text[] not null default '{}',
  location text not null default 'United States',
  device text not null default 'Both',
  frequency text not null default 'Daily',
  added_label text not null default 'Today',
  position int not null default 0
);
create index tracked_keywords_client_idx on public.tracked_keywords (client_id);

create table public.tasks (
  client_id uuid not null references public.clients (id) on delete cascade,
  id text not null,
  title text not null,
  module text not null,
  owner text not null default '',
  due_label text not null default '',
  priority text not null default 'Medium',
  done boolean not null default false,
  position int not null default 0,
  primary key (client_id, id)
);

create table public.alerts (
  client_id uuid not null references public.clients (id) on delete cascade,
  id text not null,
  title text not null,
  message text not null default '',
  time_label text not null default '',
  severity text not null default 'Medium',
  go_screen text not null default 'overview',
  button_label text not null default 'Open',
  resolved boolean not null default false,
  position int not null default 0,
  primary key (client_id, id)
);

create table public.alert_rules (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  rule text not null,
  channel text not null default '',
  enabled boolean not null default true,
  position int not null default 0
);

create table public.project_shares (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  name text not null,
  email text not null,
  role text not null default 'Client viewer',
  status text not null default 'Invited',
  position int not null default 0
);

create table public.content_items (
  client_id uuid not null references public.clients (id) on delete cascade,
  id text not null,
  title text not null,
  keyword text not null default '',
  stage int not null default 0 check (stage between 0 and 4),
  owner text not null default '—',
  score int not null default 0,
  source text not null default '',
  volume_label text not null default '',
  topic text not null default '',
  due_day int,
  has_draft boolean not null default false,
  body_html text,
  position int not null default 0,
  primary key (client_id, id)
);

create table public.site_issues (
  client_id uuid not null references public.clients (id) on delete cascade,
  id text not null,
  data jsonb not null,
  status text not null default '',
  position int not null default 0,
  primary key (client_id, id)
);

create table public.reviews (
  client_id uuid not null references public.clients (id) on delete cascade,
  id text not null,
  author text not null,
  rating int not null check (rating between 1 and 5),
  source text not null default 'Google',
  location text not null default '',
  ago_label text not null default '',
  body text not null default '',
  replied boolean not null default false,
  reply_text text,
  position int not null default 0,
  primary key (client_id, id)
);

create table public.gbp_listings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  name text not null,
  type text not null default 'Clinic',
  location text not null default '',
  status text not null default 'Pending verification',
  rating numeric not null default 0,
  reviews_count int not null default 0,
  health int not null default 0,
  position int not null default 0
);

create table public.review_auto_rules (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  name text not null,
  stars int[] not null default '{}',
  keywords text not null default '',
  source text not null default 'All platforms',
  action text not null default 'Draft for approval',
  tone text not null default 'Warm',
  delay text not null default '2 hours',
  enabled boolean not null default true,
  replies_count int not null default 0,
  position int not null default 0
);

create table public.gbp_posts (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  title text not null,
  type text not null default 'Update',
  location text not null default 'All locations',
  when_label text not null default '',
  status text not null default 'Draft',
  views_label text not null default '—',
  position int not null default 0
);

create table public.citation_campaigns (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  name text not null,
  location text not null default '',
  type text not null default 'Build',
  live int not null default 0,
  submitted int not null default 0,
  total int not null default 0,
  status text not null default 'Draft',
  owner text not null default '',
  due_label text not null default '',
  position int not null default 0
);

create table public.outreach_prospects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  domain text not null,
  contact text not null default '',
  authority int not null default 0,
  stage int not null default 0 check (stage between 0 and 4),
  last_label text not null default '',
  campaign int not null default 0,
  position int not null default 0
);

create table public.report_schedules (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  cadence_label text not null,
  format text not null default 'PDF',
  recipients text not null default '',
  position int not null default 0
);

-- ---------------------------------------------------------------------------
-- Access helpers
-- ---------------------------------------------------------------------------
create or replace function public.is_workspace_member(ws uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.workspace_users wu
    where wu.workspace_id = ws and wu.user_id = (select auth.uid())
  );
$$;

create or replace function public.is_workspace_admin(ws uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.workspace_users wu
    where wu.workspace_id = ws and wu.user_id = (select auth.uid()) and wu.role = 'Admin'
  );
$$;

create or replace function public.is_client_member(c uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.clients cl
    join public.workspace_users wu on wu.workspace_id = cl.workspace_id
    where cl.id = c and wu.user_id = (select auth.uid())
  );
$$;

revoke execute on function public.is_workspace_member(uuid) from anon;
revoke execute on function public.is_workspace_admin(uuid) from anon;
revoke execute on function public.is_client_member(uuid) from anon;

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.workspaces enable row level security;
alter table public.workspace_users enable row level security;
alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.client_domains enable row level security;
alter table public.client_competitors enable row level security;
alter table public.client_topics enable row level security;
alter table public.workspace_datasets enable row level security;
alter table public.client_datasets enable row level security;
alter table public.client_settings enable row level security;
alter table public.workspace_settings enable row level security;
alter table public.user_settings enable row level security;
alter table public.team_members enable row level security;
alter table public.api_keys enable row level security;
alter table public.integrations enable row level security;
alter table public.ai_providers enable row level security;
alter table public.ai_job_routing enable row level security;
alter table public.tracked_keywords enable row level security;
alter table public.tasks enable row level security;
alter table public.alerts enable row level security;
alter table public.alert_rules enable row level security;
alter table public.project_shares enable row level security;
alter table public.content_items enable row level security;
alter table public.site_issues enable row level security;
alter table public.reviews enable row level security;
alter table public.gbp_listings enable row level security;
alter table public.review_auto_rules enable row level security;
alter table public.gbp_posts enable row level security;
alter table public.citation_campaigns enable row level security;
alter table public.outreach_prospects enable row level security;
alter table public.report_schedules enable row level security;

create policy "members read their workspaces" on public.workspaces
  for select to authenticated using (public.is_workspace_member(id));
create policy "admins update their workspaces" on public.workspaces
  for update to authenticated using (public.is_workspace_admin(id)) with check (public.is_workspace_admin(id));

create policy "members see co-members" on public.workspace_users
  for select to authenticated using (public.is_workspace_member(workspace_id));
create policy "admins manage members" on public.workspace_users
  for all to authenticated using (public.is_workspace_admin(workspace_id)) with check (public.is_workspace_admin(workspace_id));

create policy "own profile" on public.profiles
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "own settings" on public.user_settings
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Workspace-scoped tables any member can read and write.
do $$
declare t text;
begin
  foreach t in array array['clients', 'workspace_datasets']
  loop
    execute format(
      'create policy "workspace members" on public.%I for all to authenticated using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id))',
      t);
  end loop;
end $$;

-- Workspace administration: members can read, only admins can change.
do $$
declare t text;
begin
  foreach t in array array['workspace_settings', 'team_members', 'api_keys', 'integrations', 'ai_providers', 'ai_job_routing']
  loop
    execute format(
      'create policy "workspace members read" on public.%I for select to authenticated using (public.is_workspace_member(workspace_id))',
      t);
    execute format(
      'create policy "workspace admins write" on public.%I for all to authenticated using (public.is_workspace_admin(workspace_id)) with check (public.is_workspace_admin(workspace_id))',
      t);
  end loop;
end $$;

-- Client-scoped tables: any member of the owning workspace can read and write.
do $$
declare t text;
begin
  foreach t in array array['client_domains', 'client_competitors', 'client_topics', 'client_datasets', 'client_settings', 'tracked_keywords', 'tasks', 'alerts', 'alert_rules', 'project_shares', 'content_items', 'site_issues', 'reviews', 'gbp_listings', 'review_auto_rules', 'gbp_posts', 'citation_campaigns', 'outreach_prospects', 'report_schedules']
  loop
    execute format(
      'create policy "client members" on public.%I for all to authenticated using (public.is_client_member(client_id)) with check (public.is_client_member(client_id))',
      t);
    execute format('create index if not exists %I on public.%I (client_id)', t || '_client_id_idx', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Replace a whole ordered list in one transaction (used when the UI edits a list).
-- Runs as the caller, so row level security still applies to the delete and the insert.
-- ---------------------------------------------------------------------------
create or replace function public.replace_rows(p_table text, p_owner uuid, p_rows jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  owner_col text;
  cols text;
begin
  if p_table = any (array['tracked_keywords', 'alert_rules', 'project_shares', 'gbp_listings', 'review_auto_rules', 'gbp_posts', 'citation_campaigns', 'outreach_prospects', 'report_schedules']) then
    owner_col := 'client_id';
  elsif p_table = any (array['team_members', 'api_keys']) then
    owner_col := 'workspace_id';
  else
    raise exception 'replace_rows: table % is not allowed', p_table;
  end if;

  select string_agg(quote_ident(c.column_name), ', ' order by c.ordinal_position)
    into cols
  from information_schema.columns c
  where c.table_schema = 'public' and c.table_name = p_table and c.column_name not in ('id', owner_col);

  execute format('delete from public.%I where %I = $1', p_table, owner_col) using p_owner;
  execute format(
    'insert into public.%1$I (%2$I, %3$s) select $1, %3$s from jsonb_populate_recordset(null::public.%1$I, $2)',
    p_table, owner_col, cols) using p_owner, p_rows;
end;
$$;

revoke execute on function public.replace_rows(text, uuid, jsonb) from anon;

-- ---------------------------------------------------------------------------
-- Invites: when someone signs up with an email a workspace invited, add them to it.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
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

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
