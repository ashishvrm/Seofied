-- Citations: each client location's master details (the source of truth for name, address and
-- phone), where the location is listed across directories, and the directories each campaign
-- works through. Campaign progress is counted from its directories instead of stored twice.

create type public.citation_status as enum ('accurate', 'pending', 'inconsistent', 'duplicate', 'missing');
create type public.campaign_directory_status as enum ('draft', 'submitted', 'live');

create table public.business_locations (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 120),
  business_name text not null check (length(trim(business_name)) between 1 and 200),
  address text not null check (length(trim(address)) between 1 and 300),
  phone text not null check (length(trim(phone)) between 3 and 40),
  website text not null default '' check (length(website) <= 300),
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (client_id, name)
);
create index business_locations_client_idx on public.business_locations (client_id);

create table public.directory_listings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  location_id uuid not null references public.business_locations (id) on delete cascade,
  directory_key text not null check (directory_key ~ '^[a-z0-9_]+$'),
  status public.citation_status not null,
  issue text not null default '' check (length(issue) <= 300),
  fix_requested_at timestamptz,
  checked_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (location_id, directory_key)
);
create index directory_listings_client_idx on public.directory_listings (client_id);

alter table public.citation_campaigns
  add column location_id uuid references public.business_locations (id) on delete set null,
  drop column live_count,
  drop column submitted_count,
  drop column total_count;
create index citation_campaigns_location_idx on public.citation_campaigns (location_id);

create table public.citation_campaign_directories (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  campaign_id uuid not null references public.citation_campaigns (id) on delete cascade,
  directory_key text not null check (directory_key ~ '^[a-z0-9_]+$'),
  status public.campaign_directory_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (campaign_id, directory_key)
);
create index citation_campaign_directories_client_idx on public.citation_campaign_directories (client_id);

-- A campaign's directories always belong to the campaign's client.
create or replace function private.check_campaign_directory_client()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.citation_campaigns c where c.id = new.campaign_id and c.client_id = new.client_id) then
    raise exception 'Campaign % does not belong to client %', new.campaign_id, new.client_id;
  end if;
  return new;
end;
$$;
revoke all on function private.check_campaign_directory_client() from public;
create trigger check_campaign_directory_client before insert or update on public.citation_campaign_directories
  for each row execute function private.check_campaign_directory_client();

-- Same for listings and their location.
create or replace function private.check_directory_listing_client()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.business_locations l where l.id = new.location_id and l.client_id = new.client_id) then
    raise exception 'Location % does not belong to client %', new.location_id, new.client_id;
  end if;
  return new;
end;
$$;
revoke all on function private.check_directory_listing_client() from public;
create trigger check_directory_listing_client before insert or update on public.directory_listings
  for each row execute function private.check_directory_listing_client();

-- And for a campaign's location.
create or replace function private.check_campaign_location_client()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.location_id is not null
     and not exists (select 1 from public.business_locations l where l.id = new.location_id and l.client_id = new.client_id) then
    raise exception 'Location % does not belong to client %', new.location_id, new.client_id;
  end if;
  return new;
end;
$$;
revoke all on function private.check_campaign_location_client() from public;
create trigger check_campaign_location_client before insert or update of location_id, client_id on public.citation_campaigns
  for each row execute function private.check_campaign_location_client();

do $$
declare t text;
begin
  foreach t in array array['business_locations', 'directory_listings', 'citation_campaign_directories']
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
