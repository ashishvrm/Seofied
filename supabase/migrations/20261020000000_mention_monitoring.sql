-- Brand & mention monitoring: each client watches a few queries (brand, products, people,
-- competitors); the worker polls free sources (news via GDELT, Hacker News, Bluesky, the client's
-- own RSS/Atom feeds such as Google Alerts) hourly and stores what matches, with whether the page
-- links to the client. Members read the feed; editors manage queries and triage mentions.

alter type public.app_screen add value if not exists 'mentions' after 'competitors';

create table public.mention_queries (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 80),
  -- Any of these (words or phrases) makes a match…
  terms text[] not null check (cardinality(terms) between 1 and 5),
  -- …but only alongside one of these, when given (for ambiguous names like "Halcyon")…
  context_terms text[] not null default '{}' check (cardinality(context_terms) <= 10),
  -- …and never with these.
  excluded_terms text[] not null default '{}' check (cardinality(excluded_terms) <= 10),
  sources text[] not null default array['news', 'hacker_news', 'feeds']
    check (cardinality(sources) between 1 and 4 and sources <@ array['news', 'hacker_news', 'bluesky', 'feeds']),
  feed_urls text[] not null default '{}' check (cardinality(feed_urls) <= 10),
  is_active boolean not null default true,
  last_polled_at timestamptz,
  last_error text not null default '' check (length(last_error) <= 500),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index mention_queries_client on public.mention_queries (client_id);
create index mention_queries_created_by on public.mention_queries (created_by);
create index mention_queries_due on public.mention_queries (last_polled_at nulls first) where is_active;

-- Each term and feed is checked for length and form; at most ten queries per client.
create or replace function private.check_mention_query()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_term text;
begin
  foreach v_term in array new.terms || new.context_terms || new.excluded_terms loop
    if length(trim(v_term)) not between 2 and 80 then
      raise exception 'Each term needs 2–80 characters.' using errcode = '23514';
    end if;
  end loop;
  foreach v_term in array new.feed_urls loop
    if v_term !~ '^https://[^\s/]+\.[^\s]+$' or length(v_term) > 500 then
      raise exception 'Feeds must be https:// addresses.' using errcode = '23514';
    end if;
  end loop;
  if tg_op = 'INSERT' and (select count(*) from public.mention_queries q where q.client_id = new.client_id) >= 10 then
    raise exception 'A client can watch up to 10 queries.' using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger mention_queries_check before insert or update on public.mention_queries
  for each row execute function private.check_mention_query();
create trigger mention_queries_touch before update on public.mention_queries
  for each row execute function private.touch_updated_at();

create table public.mentions (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  query_id uuid not null references public.mention_queries (id) on delete cascade,
  source text not null check (source in ('news', 'hacker_news', 'bluesky', 'feeds')),
  url text not null check (url ~ '^https?://' and length(url) <= 2000),
  url_hash text not null,
  title text not null default '' check (length(title) <= 300),
  snippet text not null default '' check (length(snippet) <= 1000),
  author text not null default '' check (length(author) <= 200),
  domain text not null default '' check (length(domain) <= 253),
  language text not null default '' check (length(language) <= 40),
  published_at timestamptz,
  -- Points, likes or similar, where the source gives one.
  reach integer check (reach is null or reach >= 0),
  -- Null until checked; then whether the page links to the client's site.
  has_link boolean,
  status text not null default 'new' check (status in ('new', 'handled', 'ignored')),
  discovered_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (query_id, url_hash)
);

create index mentions_client_time on public.mentions (client_id, coalesce(published_at, discovered_at) desc);
create index mentions_query on public.mentions (query_id);

create trigger mentions_touch before update on public.mentions
  for each row execute function private.touch_updated_at();

alter table public.mention_queries enable row level security;
alter table public.mentions enable row level security;

create policy mention_queries_select on public.mention_queries for select to authenticated using ((select private.is_client_member(client_id)));
create policy mention_queries_insert on public.mention_queries for insert to authenticated with check ((select private.can_edit_client(client_id)));
create policy mention_queries_update on public.mention_queries for update to authenticated
  using ((select private.can_edit_client(client_id))) with check ((select private.can_edit_client(client_id)));
create policy mention_queries_delete on public.mention_queries for delete to authenticated using ((select private.can_edit_client(client_id)));

create policy mentions_select on public.mentions for select to authenticated using ((select private.is_client_member(client_id)));
create policy mentions_update on public.mentions for update to authenticated
  using ((select private.can_edit_client(client_id))) with check ((select private.can_edit_client(client_id)));
create policy mentions_delete on public.mentions for delete to authenticated using ((select private.can_edit_client(client_id)));

-- Members can't write poll bookkeeping or invent mentions; editors only triage them.
revoke insert, update, delete on public.mention_queries from anon, authenticated;
grant select, delete on public.mention_queries to authenticated;
grant insert (client_id, name, terms, context_terms, excluded_terms, sources, feed_urls, is_active) on public.mention_queries to authenticated;
grant update (name, terms, context_terms, excluded_terms, sources, feed_urls, is_active) on public.mention_queries to authenticated;
revoke insert, update, delete on public.mentions from anon, authenticated;
grant select, delete on public.mentions to authenticated;
grant update (status) on public.mentions to authenticated;

-- The worker ---------------------------------------------------------------------------------------

-- Queues a poll for every active query not polled in the last hour (up to 100 a call).
create or replace function public.job_queue_due_mention_polls(p_job_secret text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_query record;
  v_queued integer := 0;
begin
  perform private.require_job_secret(p_job_secret);
  for v_query in
    select q.id, q.client_id, c.workspace_id
    from public.mention_queries q
    join public.clients c on c.id = q.client_id
    where q.is_active and (q.last_polled_at is null or q.last_polled_at < now() - interval '1 hour')
    order by q.last_polled_at nulls first
    limit 100
    for update of q skip locked
  loop
    update public.mention_queries set last_polled_at = now() where id = v_query.id;
    perform private.enqueue_job('mention_poll', v_query.workspace_id, v_query.client_id, jsonb_build_object('queryId', v_query.id), v_query.id::text, now(), 3, 0::smallint);
    v_queued := v_queued + 1;
  end loop;
  return v_queued;
end;
$$;

-- What to look for: the query, the client's domains (to tell linked mentions) and where to start.
create or replace function public.job_mention_query(p_job_secret text, p_job_id uuid, p_worker text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_query public.mention_queries;
begin
  perform private.require_job_secret(p_job_secret);
  select q.* into v_query
  from public.background_jobs j
  join public.mention_queries q on q.id = (j.payload ->> 'queryId')::uuid
  where j.id = p_job_id and j.kind = 'mention_poll' and j.status = 'running' and j.worker_id = p_worker;
  if v_query.id is null then
    return null;
  end if;
  return jsonb_build_object(
    'queryId', v_query.id,
    'terms', to_jsonb(v_query.terms),
    'contextTerms', to_jsonb(v_query.context_terms),
    'excludedTerms', to_jsonb(v_query.excluded_terms),
    'sources', to_jsonb(v_query.sources),
    'feedUrls', to_jsonb(v_query.feed_urls),
    'clientDomains', coalesce((
      select jsonb_agg(distinct lower(d))
      from (
        select c.primary_domain as d from public.clients c where c.id = v_query.client_id and coalesce(c.primary_domain, '') <> ''
        union select cs.domain from public.client_sites cs where cs.client_id = v_query.client_id
      ) domains
    ), '[]'::jsonb),
    -- New queries look back a week; later polls from the newest mention (with an hour of overlap).
    'since', coalesce(
      (select max(m.published_at) - interval '1 hour' from public.mentions m where m.query_id = v_query.id),
      now() - interval '7 days'
    )
  );
end;
$$;

-- Saves found mentions (new ones only) and the poll's outcome; returns how many were new.
create or replace function public.job_save_mentions(p_job_secret text, p_job_id uuid, p_worker text, p_mentions jsonb, p_error text default '')
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_query public.mention_queries;
  v_new integer;
begin
  perform private.require_job_secret(p_job_secret);
  select q.* into v_query
  from public.background_jobs j
  join public.mention_queries q on q.id = (j.payload ->> 'queryId')::uuid
  where j.id = p_job_id and j.kind = 'mention_poll' and j.status = 'running' and j.worker_id = p_worker;
  if v_query.id is null then
    raise exception 'This job is not yours to run.' using errcode = '42501';
  end if;
  if jsonb_typeof(coalesce(p_mentions, '[]'::jsonb)) <> 'array' or jsonb_array_length(coalesce(p_mentions, '[]'::jsonb)) > 300 then
    raise exception 'Up to 300 mentions per save.' using errcode = '22023';
  end if;

  with inserted as (
    insert into public.mentions (client_id, query_id, source, url, url_hash, title, snippet, author, domain, language, published_at, reach, has_link)
    select v_query.client_id, v_query.id, m.source, m.url, encode(extensions.digest(m.url, 'sha256'), 'hex'),
           left(coalesce(m.title, ''), 300), left(coalesce(m.snippet, ''), 1000), left(coalesce(m.author, ''), 200),
           left(lower(coalesce(m.domain, '')), 253), left(coalesce(m.language, ''), 40), m.published_at, case when m.reach >= 0 then m.reach end, m.has_link
    from jsonb_to_recordset(coalesce(p_mentions, '[]'::jsonb)) as m(
      source text, url text, title text, snippet text, author text, domain text, language text, published_at timestamptz, reach integer, has_link boolean
    )
    where m.source = any (v_query.sources) and m.url ~ '^https?://' and length(m.url) <= 2000
    on conflict (query_id, url_hash) do nothing
    returning 1
  )
  select count(*) into v_new from inserted;

  update public.mention_queries set last_error = left(coalesce(p_error, ''), 500) where id = v_query.id;

  -- One alert at most every 12 hours per client, so an active brand doesn't flood the inbox.
  if v_new > 0 and not exists (
    select 1 from public.alerts a where a.client_id = v_query.client_id and a.target_screen = 'mentions' and a.occurred_at > now() - interval '12 hours'
  ) then
    insert into public.alerts (client_id, title, message, severity, target_screen, action_label)
    values (
      v_query.client_id,
      format('%s new mention%s of %s', v_new, case when v_new = 1 then '' else 's' end, v_query.name),
      'Unlinked mentions are easy link requests: ask the author to link the name to the site.',
      'medium',
      'mentions',
      'Review mentions'
    );
  end if;
  return v_new;
end;
$$;

revoke all on function private.check_mention_query() from public;
revoke all on function public.job_queue_due_mention_polls(text) from public;
revoke all on function public.job_mention_query(text, uuid, text) from public;
revoke all on function public.job_save_mentions(text, uuid, text, jsonb, text) from public;
grant execute on function public.job_queue_due_mention_polls(text) to anon, authenticated;
grant execute on function public.job_mention_query(text, uuid, text) to anon, authenticated;
grant execute on function public.job_save_mentions(text, uuid, text, jsonb, text) to anon, authenticated;
