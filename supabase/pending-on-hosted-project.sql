-- Statements from migrations/20261004160000_seofied_schema.sql that have NOT been applied to the
-- hosted "Seofied" project yet (eahrvghklwcbbuwsixok). Supabase holds statements containing
-- DELETE / REVOKE / auth triggers for approval, and the approval window expired during setup.
-- Run this once in the Supabase SQL editor. Everything else (tables, RLS policies, demo data)
-- is already live.

-- 1. Lets the app save edited lists (tracked keywords, rules, listings, team…) atomically.
create or replace function public.replace_rows(p_table text, p_owner uuid, p_rows jsonb)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  owner_col text;
  cols text;
begin
  if p_table = any (array['tracked_keywords','alert_rules','project_shares','gbp_listings','review_auto_rules','gbp_posts','citation_campaigns','outreach_prospects','report_schedules']) then
    owner_col := 'client_id';
  elsif p_table = any (array['team_members', 'api_keys']) then
    owner_col := 'workspace_id';
  else
    raise exception 'replace_rows: table % is not allowed', p_table;
  end if;
  select string_agg(quote_ident(c.column_name), ', ' order by c.ordinal_position) into cols
  from information_schema.columns c
  where c.table_schema = 'public' and c.table_name = p_table and c.column_name not in ('id', owner_col);
  execute format('delete from public.%I where %I = $1', p_table, owner_col) using p_owner;
  execute format('insert into public.%1$I (%2$I, %3$s) select $1, %3$s from jsonb_populate_recordset(null::public.%1$I, $2)',
    p_table, owner_col, cols) using p_owner, p_rows;
end;
$$;

-- 2. Signed-out visitors must not call the access helpers.
revoke execute on function public.replace_rows(text, uuid, jsonb) from anon;
revoke execute on function public.is_workspace_member(uuid) from anon;
revoke execute on function public.is_workspace_admin(uuid) from anon;
revoke execute on function public.is_client_member(uuid) from anon;

-- 3. Invites: anyone who signs up with an email on a workspace's team list joins that workspace.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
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
  update public.team_members set status = 'Active' where lower(email) = lower(new.email) and status = 'Invited';
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. Housekeeping: an empty migration record created by mistake during setup.
delete from supabase_migrations.schema_migrations where name = 'seofied_schema';

-- 5. Optional: remove the QA account used to test the app during setup.
-- delete from auth.users where email = 'qa@seofied.dev';
