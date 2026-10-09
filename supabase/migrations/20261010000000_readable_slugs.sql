-- Readable, stable URLs: /clients/halcyon-health/dashboard instead of a UUID, and
-- ?open=how-to-choose-a-therapist for a content item. Slugs are set once when the row is
-- created and never change afterwards, so links people saved or shared keep working after a rename.

create or replace function private.slugify(p_text text)
returns text
language sql
immutable
set search_path = ''
as $$
  select coalesce(nullif(trim(both '-' from regexp_replace(lower(coalesce(p_text, '')), '[^a-z0-9]+', '-', 'g')), ''), 'untitled');
$$;

-- Clients: unique across Seofied (a person can belong to more than one workspace).
alter table public.clients add column if not exists slug text;

-- Runs as the definer so the uniqueness check sees clients in workspaces the person can't read.
create or replace function private.assign_client_slug()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_base text;
  v_candidate text;
  v_suffix int := 1;
begin
  if tg_op = 'UPDATE' then
    new.slug := old.slug;
    return new;
  end if;
  v_base := left(private.slugify(new.name), 60);
  v_candidate := v_base;
  while exists (select 1 from public.clients where slug = v_candidate) loop
    v_suffix := v_suffix + 1;
    v_candidate := v_base || '-' || v_suffix;
  end loop;
  new.slug := v_candidate;
  return new;
end;
$$;

do $$
declare
  v_client record;
  v_base text;
  v_candidate text;
  v_suffix int;
begin
  for v_client in select id, name from public.clients where slug is null order by created_at loop
    v_base := left(private.slugify(v_client.name), 60);
    v_candidate := v_base;
    v_suffix := 1;
    while exists (select 1 from public.clients where slug = v_candidate) loop
      v_suffix := v_suffix + 1;
      v_candidate := v_base || '-' || v_suffix;
    end loop;
    update public.clients set slug = v_candidate where id = v_client.id;
  end loop;
end;
$$;

alter table public.clients alter column slug set not null;
alter table public.clients drop constraint if exists clients_slug_format;
alter table public.clients add constraint clients_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
create unique index if not exists clients_slug_key on public.clients (slug);

drop trigger if exists assign_client_slug on public.clients;
create trigger assign_client_slug before insert or update of slug on public.clients
for each row execute function private.assign_client_slug();

-- Content items: unique within their client.
alter table public.content_items add column if not exists slug text;

create or replace function private.assign_content_slug()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_base text;
  v_candidate text;
  v_suffix int := 1;
begin
  if tg_op = 'UPDATE' then
    new.slug := old.slug;
    return new;
  end if;
  v_base := left(private.slugify(new.title), 80);
  v_candidate := v_base;
  while exists (select 1 from public.content_items where client_id = new.client_id and slug = v_candidate) loop
    v_suffix := v_suffix + 1;
    v_candidate := v_base || '-' || v_suffix;
  end loop;
  new.slug := v_candidate;
  return new;
end;
$$;

do $$
declare
  v_item record;
  v_base text;
  v_candidate text;
  v_suffix int;
begin
  for v_item in select id, client_id, title from public.content_items where slug is null order by created_at, position loop
    v_base := left(private.slugify(v_item.title), 80);
    v_candidate := v_base;
    v_suffix := 1;
    while exists (select 1 from public.content_items where client_id = v_item.client_id and slug = v_candidate) loop
      v_suffix := v_suffix + 1;
      v_candidate := v_base || '-' || v_suffix;
    end loop;
    update public.content_items set slug = v_candidate where id = v_item.id;
  end loop;
end;
$$;

alter table public.content_items alter column slug set not null;
alter table public.content_items drop constraint if exists content_items_slug_format;
alter table public.content_items add constraint content_items_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
create unique index if not exists content_items_client_slug_key on public.content_items (client_id, slug);

drop trigger if exists assign_content_slug on public.content_items;
create trigger assign_content_slug before insert or update of slug on public.content_items
for each row execute function private.assign_content_slug();
