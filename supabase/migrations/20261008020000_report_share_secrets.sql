-- Share link hashes never leave the database: members can read everything about a link except its
-- token and password hashes; a generated column says whether a password is set.
alter table public.report_shares add column if not exists has_password boolean generated always as (password_hash is not null) stored;

revoke select on public.report_shares from authenticated;
grant select (id, client_id, report_id, token_hint, has_password, expires_at, revoked_at, view_count, last_viewed_at, created_by, created_at, updated_at)
  on public.report_shares to authenticated;
