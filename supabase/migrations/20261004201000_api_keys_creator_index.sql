-- Covering index for the api_keys.created_by foreign key (Supabase advisor 0001).
create index if not exists api_keys_created_by_idx on public.api_keys (created_by);
