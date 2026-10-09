-- Topic research: AI mind maps that grow from a seed topic, saved per client so the team can
-- come back to them. The tree is a flat list of nodes (id, parentId, depth ≤ 4) kept as JSON.
alter type public.app_screen add value if not exists 'topics' after 'keywords';

create table if not exists public.topic_maps (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  seed text not null check (length(trim(seed)) between 2 and 120),
  nodes jsonb not null check (jsonb_typeof(nodes) = 'array' and jsonb_array_length(nodes) between 1 and 400),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists topic_maps_client_idx on public.topic_maps (client_id, updated_at desc);
create index if not exists topic_maps_created_by_idx on public.topic_maps (created_by);

drop trigger if exists touch_topic_maps on public.topic_maps;
create trigger touch_topic_maps before update on public.topic_maps
for each row execute function private.touch_updated_at();

alter table public.topic_maps enable row level security;

drop policy if exists topic_maps_select on public.topic_maps;
create policy topic_maps_select on public.topic_maps for select to authenticated
  using ((select private.is_client_member(client_id)));
drop policy if exists topic_maps_insert on public.topic_maps;
create policy topic_maps_insert on public.topic_maps for insert to authenticated
  with check ((select private.can_edit_client(client_id)));
drop policy if exists topic_maps_update on public.topic_maps;
create policy topic_maps_update on public.topic_maps for update to authenticated
  using ((select private.can_edit_client(client_id))) with check ((select private.can_edit_client(client_id)));
drop policy if exists topic_maps_delete on public.topic_maps;
create policy topic_maps_delete on public.topic_maps for delete to authenticated
  using ((select private.can_edit_client(client_id)));

revoke all on public.topic_maps from anon, authenticated;
grant select, delete on public.topic_maps to authenticated;
grant insert (client_id, seed, nodes) on public.topic_maps to authenticated;
grant update (nodes) on public.topic_maps to authenticated;
