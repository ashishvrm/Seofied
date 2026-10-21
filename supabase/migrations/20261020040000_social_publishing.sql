-- Social publishing: connect a client's LinkedIn pages, Facebook Pages and Instagram business
-- accounts; compose a post once with per-account wording; send it to the client for approval
-- through a link (no sign-in); schedule it; the worker publishes it and records each result.
--
-- Access tokens are sealed by the app server (AES-256-GCM, bound to the account) before they arrive
-- here and are never readable through the API. Status changes that mean "approved" or "published"
-- can only come from the client's review link or the worker.

alter type public.app_screen add value if not exists 'social' after 'content';

create table public.social_accounts (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  network text not null check (network in ('linkedin', 'facebook', 'instagram')),
  external_id text not null check (length(external_id) between 1 and 100),
  name text not null check (length(name) between 1 and 200),
  picture_url text not null default '' check (picture_url = '' or (picture_url ~ '^https://' and length(picture_url) <= 1000)),
  sealed_token text not null check (length(sealed_token) <= 8000),
  token_expires_at timestamptz,
  status text not null default 'active' check (status in ('active', 'needs_reconnect')),
  last_error text not null default '' check (length(last_error) <= 500),
  connected_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (client_id, network, external_id)
);

create index social_accounts_connected_by on public.social_accounts (connected_by);
create trigger social_accounts_touch before update on public.social_accounts for each row execute function private.touch_updated_at();

create table public.social_posts (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  title text not null default '' check (length(title) <= 120),
  status text not null default 'draft' check (status in (
    'draft', 'in_review', 'changes_requested', 'approved', 'scheduled', 'publishing', 'published', 'partially_published', 'failed'
  )),
  scheduled_at timestamptz,
  published_at timestamptz,
  review_note text not null default '' check (length(review_note) <= 1000),
  reviewed_by_name text not null default '' check (length(reviewed_by_name) <= 120),
  reviewed_at timestamptz,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index social_posts_client_time on public.social_posts (client_id, coalesce(scheduled_at, created_at));
create index social_posts_due on public.social_posts (scheduled_at) where status = 'scheduled';
create index social_posts_created_by on public.social_posts (created_by);
create trigger social_posts_touch before update on public.social_posts for each row execute function private.touch_updated_at();

create table public.social_post_targets (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.social_posts (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  account_id uuid not null references public.social_accounts (id) on delete cascade,
  body text not null default '' check (length(body) <= 5000),
  link_url text not null default '' check (link_url = '' or (link_url ~ '^https?://' and length(link_url) <= 2000)),
  image_url text not null default '' check (image_url = '' or (image_url ~ '^https://' and length(image_url) <= 2000)),
  status text not null default 'pending' check (status in ('pending', 'published', 'failed')),
  external_post_id text not null default '' check (length(external_post_id) <= 300),
  external_url text not null default '' check (external_url = '' or (external_url ~ '^https://' and length(external_url) <= 2000)),
  error text not null default '' check (length(error) <= 500),
  attempts integer not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (post_id, account_id)
);

create index social_post_targets_account on public.social_post_targets (account_id);
create index social_post_targets_client on public.social_post_targets (client_id);
create trigger social_post_targets_touch before update on public.social_post_targets for each row execute function private.touch_updated_at();

create table public.social_review_links (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  post_id uuid not null references public.social_posts (id) on delete cascade,
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  token_hint text not null check (length(token_hint) = 4),
  expires_at timestamptz not null,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index social_review_links_post on public.social_review_links (post_id);
create index social_review_links_created_by on public.social_review_links (created_by);

-- Rules people can't bypass ------------------------------------------------------------------------

-- Signed-in people may move a post between draft, review and scheduled, and only while it hasn't
-- started publishing; "approved", "publishing" and the results come from the review link and the worker.
create or replace function private.guard_social_post()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.status in ('publishing', 'published') then
    raise exception 'This post has been published and can’t be changed.' using errcode = '23514';
  end if;
  -- A partly published or failed post can only be scheduled again (its failed accounts are retried).
  if tg_op = 'UPDATE' and old.status in ('partially_published', 'failed') and new.status not in ('scheduled', old.status) then
    raise exception 'Schedule it again to retry the accounts that failed.' using errcode = '23514';
  end if;
  if new.status not in ('draft', 'in_review', 'scheduled') and (tg_op = 'INSERT' or new.status is distinct from old.status) then
    raise exception 'Only the client’s review or publishing can set a post to %.', new.status using errcode = '23514';
  end if;
  if tg_op = 'UPDATE' and (new.reviewed_by_name is distinct from old.reviewed_by_name or new.reviewed_at is distinct from old.reviewed_at or new.published_at is distinct from old.published_at) then
    raise exception 'Review and publishing details are recorded by the system.' using errcode = '23514';
  end if;
  if new.status = 'scheduled' then
    if new.scheduled_at is null or new.scheduled_at < now() - interval '2 minutes' then
      raise exception 'Choose a time in the future to schedule the post.' using errcode = '23514';
    end if;
    if tg_op = 'UPDATE' and not exists (select 1 from public.social_post_targets t where t.post_id = new.id) then
      raise exception 'Choose at least one account to post to.' using errcode = '23514';
    end if;
  end if;
  return new;
end;
$$;

create trigger social_posts_guard before insert or update on public.social_posts for each row execute function private.guard_social_post();

-- A target belongs to its post's client, through one of that client's accounts, and can be edited
-- only while the post is still being prepared.
create or replace function private.guard_social_target()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_post public.social_posts;
begin
  select * into v_post from public.social_posts p where p.id = new.post_id;
  new.client_id := v_post.client_id;
  if not exists (select 1 from public.social_accounts a where a.id = new.account_id and a.client_id = v_post.client_id) then
    raise exception 'That account isn’t connected to this client.' using errcode = '23514';
  end if;
  if current_user in ('authenticated', 'anon') and v_post.status not in ('draft', 'in_review', 'changes_requested', 'approved', 'scheduled') then
    raise exception 'This post has been published and can’t be changed.' using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger social_post_targets_guard before insert or update on public.social_post_targets for each row execute function private.guard_social_target();

-- Access -----------------------------------------------------------------------------------------

alter table public.social_accounts enable row level security;
alter table public.social_posts enable row level security;
alter table public.social_post_targets enable row level security;
alter table public.social_review_links enable row level security;

create policy social_accounts_select on public.social_accounts for select to authenticated using ((select private.is_client_member(client_id)));
create policy social_accounts_delete on public.social_accounts for delete to authenticated using ((select private.can_edit_client(client_id)));

create policy social_posts_select on public.social_posts for select to authenticated using ((select private.is_client_member(client_id)));
create policy social_posts_insert on public.social_posts for insert to authenticated with check ((select private.can_edit_client(client_id)));
create policy social_posts_update on public.social_posts for update to authenticated
  using ((select private.can_edit_client(client_id))) with check ((select private.can_edit_client(client_id)));
create policy social_posts_delete on public.social_posts for delete to authenticated
  using ((select private.can_edit_client(client_id)) and status not in ('publishing'));

create policy social_post_targets_select on public.social_post_targets for select to authenticated using ((select private.is_client_member(client_id)));
create policy social_post_targets_insert on public.social_post_targets for insert to authenticated
  with check ((select private.can_edit_client((select p.client_id from public.social_posts p where p.id = post_id))));
create policy social_post_targets_update on public.social_post_targets for update to authenticated
  using ((select private.can_edit_client(client_id))) with check ((select private.can_edit_client(client_id)));
create policy social_post_targets_delete on public.social_post_targets for delete to authenticated using ((select private.can_edit_client(client_id)));

create policy social_review_links_select on public.social_review_links for select to authenticated using ((select private.is_client_member(client_id)));

revoke all on public.social_accounts, public.social_posts, public.social_post_targets, public.social_review_links from anon;
revoke insert, update, delete, select on public.social_accounts from authenticated;
grant select (id, client_id, network, external_id, name, picture_url, token_expires_at, status, last_error, connected_by, created_at, updated_at) on public.social_accounts to authenticated;
grant delete on public.social_accounts to authenticated;
revoke insert, update on public.social_posts from authenticated;
grant insert (client_id, title, status, scheduled_at) on public.social_posts to authenticated;
grant update (title, status, scheduled_at, review_note) on public.social_posts to authenticated;
revoke insert, update on public.social_post_targets from authenticated;
grant insert (post_id, client_id, account_id, body, link_url, image_url) on public.social_post_targets to authenticated;
grant update (body, link_url, image_url) on public.social_post_targets to authenticated;
revoke insert, update, delete on public.social_review_links from authenticated;
grant select (id, client_id, post_id, token_hint, expires_at, created_by, created_at) on public.social_review_links to authenticated;

-- Connecting accounts (the app server, as the editor, after the network's sign-in) -----------------

create or replace function public.save_social_accounts(p_client_id uuid, p_accounts jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_saved integer;
begin
  if (select auth.uid()) is null or not private.can_edit_client(p_client_id) then
    raise exception 'You can’t connect accounts for this client.' using errcode = '42501';
  end if;
  if jsonb_typeof(p_accounts) <> 'array' or jsonb_array_length(p_accounts) not between 1 and 50 then
    raise exception 'Between 1 and 50 accounts.' using errcode = '22023';
  end if;
  insert into public.social_accounts (client_id, network, external_id, name, picture_url, sealed_token, token_expires_at, connected_by)
  select p_client_id, a.network, a.external_id, left(a.name, 200), coalesce(a.picture_url, ''), a.sealed_token, a.token_expires_at, (select auth.uid())
  from jsonb_to_recordset(p_accounts) as a(network text, external_id text, name text, picture_url text, sealed_token text, token_expires_at timestamptz)
  on conflict (client_id, network, external_id) do update set
    name = excluded.name, picture_url = excluded.picture_url, sealed_token = excluded.sealed_token,
    token_expires_at = excluded.token_expires_at, status = 'active', last_error = '', connected_by = excluded.connected_by;
  get diagnostics v_saved = row_count;
  return v_saved;
end;
$$;

-- Client review (a link, no sign-in) ---------------------------------------------------------------

create or replace function public.create_social_review_link(p_post_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_post public.social_posts;
  v_token text := encode(extensions.gen_random_bytes(24), 'hex');
begin
  select * into v_post from public.social_posts where id = p_post_id;
  if v_post.id is null or (select auth.uid()) is null or not private.can_edit_client(v_post.client_id) then
    raise exception 'You can’t share this post.' using errcode = '42501';
  end if;
  if v_post.status not in ('draft', 'in_review', 'changes_requested', 'approved') then
    raise exception 'Only posts that haven’t been scheduled or published can be sent for review.' using errcode = '23514';
  end if;
  if not exists (select 1 from public.social_post_targets t where t.post_id = p_post_id) then
    raise exception 'Choose at least one account before sending it for review.' using errcode = '23514';
  end if;
  insert into public.social_review_links (client_id, post_id, token_hash, token_hint, expires_at)
  values (v_post.client_id, v_post.id, encode(extensions.digest(v_token, 'sha256'), 'hex'), right(v_token, 4), now() + interval '14 days');
  update public.social_posts set status = 'in_review', review_note = '', reviewed_by_name = '', reviewed_at = null where id = v_post.id;
  return v_token;
end;
$$;

-- What the reviewer sees. Null for unknown or expired links.
create or replace function public.social_review(p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_link public.social_review_links;
  v_post public.social_posts;
begin
  select * into v_link from public.social_review_links l
  where l.token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex') and l.expires_at > now();
  if v_link.id is null then
    return null;
  end if;
  select * into v_post from public.social_posts where id = v_link.post_id;
  return jsonb_build_object(
    'clientName', (select c.name from public.clients c where c.id = v_post.client_id),
    'agencyName', (
      select coalesce(nullif(trim(ws.value ->> 'agencyName'), ''), w.name)
      from public.clients c join public.workspaces w on w.id = c.workspace_id
      left join public.workspace_settings ws on ws.workspace_id = w.id and ws.key = 'workspace.branding'
      where c.id = v_post.client_id
    ),
    'title', v_post.title,
    'status', v_post.status,
    'scheduledAt', v_post.scheduled_at,
    'reviewNote', v_post.review_note,
    'reviewedBy', v_post.reviewed_by_name,
    'expiresAt', v_link.expires_at,
    'targets', coalesce((
      select jsonb_agg(jsonb_build_object('network', a.network, 'accountName', a.name, 'pictureUrl', a.picture_url, 'body', t.body, 'linkUrl', t.link_url, 'imageUrl', t.image_url) order by a.network, a.name)
      from public.social_post_targets t join public.social_accounts a on a.id = t.account_id
      where t.post_id = v_post.id
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.social_review_decide(p_token text, p_decision text, p_name text, p_comment text default '')
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_link public.social_review_links;
  v_post public.social_posts;
  v_status text;
begin
  if p_decision not in ('approve', 'request_changes') then
    raise exception 'Unknown decision.' using errcode = '22023';
  end if;
  if length(trim(coalesce(p_name, ''))) not between 1 and 120 then
    raise exception 'Add your name so the team knows who reviewed it.' using errcode = '22023';
  end if;
  select * into v_link from public.social_review_links l
  where l.token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex') and l.expires_at > now();
  if v_link.id is null then
    raise exception 'This review link has expired.' using errcode = '42501';
  end if;
  select * into v_post from public.social_posts where id = v_link.post_id for update;
  if v_post.status <> 'in_review' then
    raise exception 'This post has already been reviewed.' using errcode = '23514';
  end if;
  v_status := case p_decision when 'approve' then 'approved' else 'changes_requested' end;
  update public.social_posts
  set status = v_status, reviewed_by_name = trim(p_name), reviewed_at = now(), review_note = left(coalesce(p_comment, ''), 1000)
  where id = v_post.id;
  insert into public.alerts (client_id, title, message, severity, target_screen, action_label)
  values (
    v_post.client_id,
    case v_status when 'approved' then format('%s approved a social post', trim(p_name)) else format('%s asked for changes to a social post', trim(p_name)) end,
    coalesce(nullif(left(p_comment, 300), ''), coalesce(nullif(v_post.title, ''), 'Open it in Social to schedule or edit.')),
    case v_status when 'approved' then 'good_news'::public.alert_severity else 'medium'::public.alert_severity end,
    'social',
    'Open Social'
  );
  return v_status;
end;
$$;

-- The worker ---------------------------------------------------------------------------------------

create or replace function public.job_queue_due_social_posts(p_job_secret text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_post record;
  v_queued integer := 0;
begin
  perform private.require_job_secret(p_job_secret);
  for v_post in
    select p.id, p.client_id, c.workspace_id
    from public.social_posts p join public.clients c on c.id = p.client_id
    where p.status = 'scheduled' and p.scheduled_at <= now()
    order by p.scheduled_at
    limit 100
    for update of p skip locked
  loop
    update public.social_posts set status = 'publishing' where id = v_post.id;
    perform private.enqueue_job('social_publish', v_post.workspace_id, v_post.client_id, jsonb_build_object('postId', v_post.id), v_post.id::text, now(), 3, 1::smallint);
    v_queued := v_queued + 1;
  end loop;
  return v_queued;
end;
$$;

-- The accounts still to post to (never one already published: no duplicate posts on a retry).
create or replace function public.job_social_publish_targets(p_job_secret text, p_job_id uuid, p_worker text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_post public.social_posts;
begin
  perform private.require_job_secret(p_job_secret);
  select p.* into v_post
  from public.background_jobs j join public.social_posts p on p.id = (j.payload ->> 'postId')::uuid
  where j.id = p_job_id and j.kind = 'social_publish' and j.status = 'running' and j.worker_id = p_worker;
  if v_post.id is null then
    return null;
  end if;
  return jsonb_build_object(
    'postId', v_post.id,
    'clientId', v_post.client_id,
    'title', v_post.title,
    'status', v_post.status,
    'targets', coalesce((
      select jsonb_agg(jsonb_build_object(
        'targetId', t.id, 'accountId', a.id, 'network', a.network, 'externalId', a.external_id, 'accountName', a.name,
        'accountStatus', a.status, 'sealedToken', a.sealed_token, 'body', t.body, 'linkUrl', t.link_url, 'imageUrl', t.image_url
      ))
      from public.social_post_targets t join public.social_accounts a on a.id = t.account_id
      where t.post_id = v_post.id and t.status <> 'published'
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.job_record_social_target(
  p_job_secret text, p_job_id uuid, p_worker text, p_target_id uuid, p_status text,
  p_external_post_id text default '', p_external_url text default '', p_error text default '', p_account_needs_reconnect boolean default false
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_post_id uuid;
begin
  perform private.require_job_secret(p_job_secret);
  if p_status not in ('published', 'failed') then
    raise exception 'Unknown target status.' using errcode = '22023';
  end if;
  select (j.payload ->> 'postId')::uuid into v_post_id
  from public.background_jobs j
  where j.id = p_job_id and j.kind = 'social_publish' and j.status = 'running' and j.worker_id = p_worker;
  if v_post_id is null then
    raise exception 'This job is not yours to run.' using errcode = '42501';
  end if;
  update public.social_post_targets
  set status = p_status, external_post_id = left(coalesce(p_external_post_id, ''), 300),
      external_url = case when coalesce(p_external_url, '') ~ '^https://' then left(p_external_url, 2000) else '' end,
      error = left(coalesce(p_error, ''), 500), attempts = attempts + 1,
      published_at = case when p_status = 'published' then now() else published_at end
  where id = p_target_id and post_id = v_post_id and status <> 'published';
  if p_account_needs_reconnect then
    update public.social_accounts a set status = 'needs_reconnect', last_error = left(coalesce(p_error, ''), 500)
    from public.social_post_targets t where t.id = p_target_id and a.id = t.account_id;
  end if;
end;
$$;

-- Settles the post once every account has been tried for the last time (or all succeeded).
create or replace function public.job_finish_social_post(p_job_secret text, p_job_id uuid, p_worker text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_post public.social_posts;
  v_total integer;
  v_published integer;
  v_status text;
begin
  perform private.require_job_secret(p_job_secret);
  select p.* into v_post
  from public.background_jobs j join public.social_posts p on p.id = (j.payload ->> 'postId')::uuid
  where j.id = p_job_id and j.kind = 'social_publish' and j.status = 'running' and j.worker_id = p_worker
  for update of p;
  if v_post.id is null then
    raise exception 'This job is not yours to run.' using errcode = '42501';
  end if;
  select count(*), count(*) filter (where t.status = 'published') into v_total, v_published from public.social_post_targets t where t.post_id = v_post.id;
  v_status := case when v_total > 0 and v_published = v_total then 'published' when v_published > 0 then 'partially_published' else 'failed' end;
  update public.social_posts set status = v_status, published_at = case when v_published > 0 then coalesce(published_at, now()) else published_at end where id = v_post.id;
  if v_status <> 'published' then
    insert into public.alerts (client_id, title, message, severity, target_screen, action_label)
    values (
      v_post.client_id,
      case v_status when 'failed' then 'A social post failed to publish' else format('A social post reached %s of %s accounts', v_published, v_total) end,
      coalesce((select string_agg(distinct t.error, ' ') from public.social_post_targets t where t.post_id = v_post.id and t.status = 'failed'), ''),
      'high',
      'social',
      'Open Social'
    );
  end if;
  return v_status;
end;
$$;

revoke all on function private.guard_social_post() from public;
revoke all on function private.guard_social_target() from public;
revoke all on function public.save_social_accounts(uuid, jsonb) from public, anon;
revoke all on function public.create_social_review_link(uuid) from public, anon;
grant execute on function public.save_social_accounts(uuid, jsonb) to authenticated;
grant execute on function public.create_social_review_link(uuid) to authenticated;
revoke all on function public.social_review(text) from public;
revoke all on function public.social_review_decide(text, text, text, text) from public;
grant execute on function public.social_review(text) to anon, authenticated;
grant execute on function public.social_review_decide(text, text, text, text) to anon, authenticated;
revoke all on function public.job_queue_due_social_posts(text) from public;
revoke all on function public.job_social_publish_targets(text, uuid, text) from public;
revoke all on function public.job_record_social_target(text, uuid, text, uuid, text, text, text, text, boolean) from public;
revoke all on function public.job_finish_social_post(text, uuid, text) from public;
grant execute on function public.job_queue_due_social_posts(text) to anon, authenticated;
grant execute on function public.job_social_publish_targets(text, uuid, text) to anon, authenticated;
grant execute on function public.job_record_social_target(text, uuid, text, uuid, text, text, text, text, boolean) to anon, authenticated;
grant execute on function public.job_finish_social_post(text, uuid, text) to anon, authenticated;

-- Post images: public (Instagram and Facebook fetch them by URL), written only by the client's editors.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('social-media', 'social-media', true, 8388608, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy social_media_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'social-media' and (select private.can_edit_client(private.uuid_or_null((storage.foldername(name))[1]))));
create policy social_media_delete on storage.objects for delete to authenticated
  using (bucket_id = 'social-media' and (select private.can_edit_client(private.uuid_or_null((storage.foldername(name))[1]))));
