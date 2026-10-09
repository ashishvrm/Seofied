-- Saved funnels per client: metric funnels (stages built from synced metrics) and search-intent
-- funnels (queries sorted into awareness, consideration and conversion by AI).
create table if not exists public.client_funnels (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 80),
  description text not null default '' check (length(description) <= 300),
  kind text not null check (kind in ('metrics', 'search_intent')),
  stages jsonb not null default '[]' check (jsonb_typeof(stages) = 'array' and jsonb_array_length(stages) <= 6),
  search_intent jsonb check (search_intent is null or jsonb_typeof(search_intent) = 'object'),
  created_by_suggestion boolean not null default false,
  position integer not null default 0,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((kind = 'metrics' and jsonb_array_length(stages) >= 2) or (kind = 'search_intent' and search_intent is not null))
);

create index if not exists client_funnels_client_idx on public.client_funnels (client_id, position);
create index if not exists client_funnels_created_by_idx on public.client_funnels (created_by);

drop trigger if exists touch_client_funnels on public.client_funnels;
create trigger touch_client_funnels before update on public.client_funnels
for each row execute function private.touch_updated_at();

alter table public.client_funnels enable row level security;

drop policy if exists client_funnels_select on public.client_funnels;
create policy client_funnels_select on public.client_funnels for select to authenticated
  using ((select private.is_client_member(client_id)));
drop policy if exists client_funnels_insert on public.client_funnels;
create policy client_funnels_insert on public.client_funnels for insert to authenticated
  with check ((select private.can_edit_client(client_id)));
drop policy if exists client_funnels_update on public.client_funnels;
create policy client_funnels_update on public.client_funnels for update to authenticated
  using ((select private.can_edit_client(client_id))) with check ((select private.can_edit_client(client_id)));
drop policy if exists client_funnels_delete on public.client_funnels;
create policy client_funnels_delete on public.client_funnels for delete to authenticated
  using ((select private.can_edit_client(client_id)));

revoke all on public.client_funnels from anon, authenticated;
grant select, delete on public.client_funnels to authenticated;
grant insert (client_id, name, description, kind, stages, search_intent, created_by_suggestion, position) on public.client_funnels to authenticated;
grant update (name, description, stages, search_intent, position) on public.client_funnels to authenticated;
