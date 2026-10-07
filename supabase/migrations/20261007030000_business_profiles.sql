-- Business profiles: listings, reviews and posts point at the client's locations (the master
-- details from Citations) instead of repeating location names; each location carries its public
-- profile (category, description, hours, attributes); reply rules use named delays; and
-- profile questions and review-request campaigns get their own tables.

-- Locations double as the public profile.
alter table public.business_locations
  add column primary_category text not null default '' check (length(primary_category) <= 120),
  add column description text not null default '' check (length(description) <= 750),
  -- [{ "day": "mon", "opens": "08:00", "closes": "20:00" } | { "day": "sun", "closed": true }]
  add column opening_hours jsonb not null default '[]'::jsonb check (jsonb_typeof(opening_hours) = 'array'),
  add column attributes text[] not null default '{}';

-- Listings, reviews and posts reference a location; null means "all locations" for posts.
alter table public.business_listings add column location_id uuid references public.business_locations (id) on delete set null;
alter table public.reviews add column location_id uuid references public.business_locations (id) on delete set null;
alter table public.business_posts add column location_id uuid references public.business_locations (id) on delete set null;

update public.business_listings bl set location_id = l.id
  from public.business_locations l where l.client_id = bl.client_id and l.name = bl.location_name;
update public.reviews r set location_id = l.id
  from public.business_locations l where l.client_id = r.client_id and l.name = r.location_name;
update public.business_posts p set location_id = l.id
  from public.business_locations l where l.client_id = p.client_id and l.name = p.location_name;

alter table public.business_listings drop column location_name;
alter table public.reviews drop column location_name;
alter table public.business_posts drop column location_name;

create index business_listings_location_idx on public.business_listings (location_id);
create index reviews_location_idx on public.reviews (location_id);
create index business_posts_location_idx on public.business_posts (location_id);

-- A reply can be drafted and sent for sign-off before it is posted.
alter table public.reviews
  add column draft_reply text check (length(draft_reply) <= 4096),
  add column draft_submitted_at timestamptz;

-- Posts carry their text and call to action, not just a title.
create type public.post_call_to_action as enum ('book', 'call', 'learn_more');
alter table public.business_posts
  add column body text not null default '' check (length(body) <= 1500),
  add column call_to_action public.post_call_to_action not null default 'book';

-- Reply rules: the delay is one of a few named choices, platforms a list (empty = every platform).
create type public.reply_delay as enum ('immediately', 'one_hour', 'two_hours', 'four_hours', 'next_business_morning');
alter table public.review_reply_rules
  add column delay public.reply_delay not null default 'two_hours',
  add column platform_list text[] not null default '{}';
update public.review_reply_rules set
  delay = case delay_label
    when 'Immediately' then 'immediately'
    when '1 hour' then 'one_hour'
    when '2 hours' then 'two_hours'
    when '4 hours' then 'four_hours'
    when 'Next business morning' then 'next_business_morning'
    else 'two_hours'
  end::public.reply_delay,
  platform_list = case when platforms = 'All platforms' then '{}' else string_to_array(replace(platforms, ', ', ','), ',') end;
alter table public.review_reply_rules drop column delay_label, drop column platforms;
alter table public.review_reply_rules rename column platform_list to platforms;

-- Questions people ask on the public profiles, and owner-added FAQs.
create table public.business_questions (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  location_id uuid references public.business_locations (id) on delete set null,
  question text not null check (length(trim(question)) between 3 and 500),
  asked_at timestamptz not null default now(),
  is_owner_question boolean not null default false,
  answer text check (length(answer) <= 1500),
  answered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index business_questions_client_idx on public.business_questions (client_id, asked_at desc);
create index business_questions_location_idx on public.business_questions (location_id);

-- Campaigns asking recent customers for a review.
create type public.review_request_channel as enum ('email', 'sms');
create type public.review_request_status as enum ('draft', 'active', 'paused');
create type public.review_request_timing as enum ('two_hours_after_visit', 'next_morning', 'three_days_after_visit');
create table public.review_request_campaigns (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 200),
  channel public.review_request_channel not null default 'email',
  message text not null check (length(trim(message)) between 10 and 1000),
  send_timing public.review_request_timing not null default 'two_hours_after_visit',
  status public.review_request_status not null default 'draft',
  sent_count int not null default 0 check (sent_count >= 0),
  opened_count int not null default 0 check (opened_count >= 0),
  clicked_count int not null default 0 check (clicked_count >= 0),
  reviews_gained int not null default 0 check (reviews_gained >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index review_request_campaigns_client_idx on public.review_request_campaigns (client_id);

-- Every location reference stays within the row's own client.
create or replace function private.check_location_client()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.location_id is not null
     and not exists (select 1 from public.business_locations l where l.id = new.location_id and l.client_id = new.client_id) then
    raise exception 'Location % does not belong to client %', new.location_id, new.client_id;
  end if;
  return new;
end;
$$;
revoke all on function private.check_location_client() from public;

do $$
declare t text;
begin
  foreach t in array array['business_listings', 'reviews', 'business_posts', 'business_questions']
  loop
    execute format('create trigger check_location_client before insert or update of location_id, client_id on public.%I for each row execute function private.check_location_client()', t);
  end loop;

  foreach t in array array['business_questions', 'review_request_campaigns']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create trigger touch_updated_at before update on public.%I for each row execute function private.touch_updated_at()', t);
    execute format('create policy %I on public.%I for select to authenticated using ((select private.is_client_member(client_id)))', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select private.can_edit_client(client_id)))', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select private.can_edit_client(client_id))) with check ((select private.can_edit_client(client_id)))', t || '_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using ((select private.can_edit_client(client_id)))', t || '_delete', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;
