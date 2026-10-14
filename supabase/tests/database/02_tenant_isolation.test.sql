-- Two agencies, four people, three clients: nobody may read or change data outside their access.
--   admin_a   admin of workspace A (all clients)
--   viewer_a  client viewer of workspace A (read only)
--   scoped_a  analyst of workspace A limited to client A1
--   admin_b   admin of workspace B
begin;
create extension if not exists pgtap with schema extensions;
select plan(24);

-- Fixtures (as the table owner, before any role switch). Fixed ids keep the assertions readable.
insert into auth.users (id, email, aud, role) values
  ('a0000000-0000-4000-8000-000000000001', 'admin-a@test.local', 'authenticated', 'authenticated'),
  ('a0000000-0000-4000-8000-000000000002', 'viewer-a@test.local', 'authenticated', 'authenticated'),
  ('a0000000-0000-4000-8000-000000000003', 'scoped-a@test.local', 'authenticated', 'authenticated'),
  ('b0000000-0000-4000-8000-000000000001', 'admin-b@test.local', 'authenticated', 'authenticated');

insert into public.workspaces (id, name) values
  ('aaaaaaaa-0000-4000-8000-000000000000', 'Agency A'),
  ('bbbbbbbb-0000-4000-8000-000000000000', 'Agency B');

insert into public.workspace_members (workspace_id, user_id, role, client_scope) values
  ('aaaaaaaa-0000-4000-8000-000000000000', 'a0000000-0000-4000-8000-000000000001', 'admin', 'all'),
  ('aaaaaaaa-0000-4000-8000-000000000000', 'a0000000-0000-4000-8000-000000000002', 'client_viewer', 'all'),
  ('aaaaaaaa-0000-4000-8000-000000000000', 'a0000000-0000-4000-8000-000000000003', 'analyst', 'selected'),
  ('bbbbbbbb-0000-4000-8000-000000000000', 'b0000000-0000-4000-8000-000000000001', 'admin', 'all');

insert into public.clients (id, workspace_id, name) values
  ('c0000000-0000-4000-8000-0000000000a1', 'aaaaaaaa-0000-4000-8000-000000000000', 'Client A1'),
  ('c0000000-0000-4000-8000-0000000000a2', 'aaaaaaaa-0000-4000-8000-000000000000', 'Client A2'),
  ('c0000000-0000-4000-8000-0000000000b1', 'bbbbbbbb-0000-4000-8000-000000000000', 'Client B1');

insert into public.team_members (id, workspace_id, user_id, full_name, email, role, client_scope, status) values
  ('d0000000-0000-4000-8000-000000000003', 'aaaaaaaa-0000-4000-8000-000000000000', 'a0000000-0000-4000-8000-000000000003',
   'Scoped Analyst', 'scoped-a@test.local', 'analyst', 'selected', 'active');
insert into public.team_member_clients (team_member_id, client_id) values
  ('d0000000-0000-4000-8000-000000000003', 'c0000000-0000-4000-8000-0000000000a1');

insert into public.tasks (client_id, title, area) values
  ('c0000000-0000-4000-8000-0000000000a1', 'A1 task', 'audit'),
  ('c0000000-0000-4000-8000-0000000000a2', 'A2 task', 'audit'),
  ('c0000000-0000-4000-8000-0000000000b1', 'B1 task', 'audit');

insert into public.client_settings (client_id, key, value) values
  ('c0000000-0000-4000-8000-0000000000b1', 'dashboard.layout', '{"widgets": []}');

-- Act as a signed-in user.
create function pg_temp.sign_in(user_id uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', user_id, 'role', 'authenticated')::text, true);
$$;

-- ── Admin of agency A ────────────────────────────────────────────────────────
select pg_temp.sign_in('a0000000-0000-4000-8000-000000000001');
set local role authenticated;

select results_eq('select name from public.clients order by name', $$values ('Client A1'), ('Client A2')$$, 'admin A sees only agency A clients');
select results_eq('select title from public.tasks order by title', $$values ('A1 task'), ('A2 task')$$, 'admin A sees only agency A tasks');
select is((select count(*)::int from public.client_settings), 0, 'admin A cannot read agency B settings');
select is((select count(*)::int from public.workspaces), 1, 'admin A sees only their own workspace');
select is((select count(*)::int from public.workspace_members where workspace_id = 'bbbbbbbb-0000-4000-8000-000000000000'), 0, 'admin A cannot list agency B members');

select lives_ok(
  $$insert into public.tasks (client_id, title, area) values ('c0000000-0000-4000-8000-0000000000a1', 'new A1 task', 'audit')$$,
  'admin A can add a task for their own client'
);
select throws_ok(
  $$insert into public.tasks (client_id, title, area) values ('c0000000-0000-4000-8000-0000000000b1', 'sneaky', 'audit')$$,
  '42501', null, 'admin A cannot add a task to agency B client'
);
select throws_ok(
  $$insert into public.clients (workspace_id, name) values ('bbbbbbbb-0000-4000-8000-000000000000', 'Planted client')$$,
  '42501', null, 'admin A cannot create a client inside agency B'
);
select results_eq(
  $$with changed as (update public.tasks set title = 'hijacked' where client_id = 'c0000000-0000-4000-8000-0000000000b1' returning 1) select count(*)::int from changed$$,
  $$values (0)$$, 'admin A cannot change agency B tasks'
);
select results_eq(
  $$with removed as (delete from public.clients where id = 'c0000000-0000-4000-8000-0000000000b1' returning 1) select count(*)::int from removed$$,
  $$values (0)$$, 'admin A cannot delete an agency B client'
);
select throws_ok(
  $$update public.tasks set client_id = 'c0000000-0000-4000-8000-0000000000b1' where title = 'A1 task'$$,
  '42501', null, 'admin A cannot move a task into an agency B client'
);
select throws_ok(
  $$insert into public.workspace_members (workspace_id, user_id, role) values ('bbbbbbbb-0000-4000-8000-000000000000', 'a0000000-0000-4000-8000-000000000001', 'admin')$$,
  '42501', null, 'admin A cannot add themselves to agency B'
);

-- ── Client viewer of agency A ────────────────────────────────────────────────
reset role;
select pg_temp.sign_in('a0000000-0000-4000-8000-000000000002');
set local role authenticated;

select is((select count(*)::int from public.tasks where title in ('A1 task', 'A2 task')), 2, 'viewer A can read agency A tasks');
select throws_ok(
  $$insert into public.tasks (client_id, title, area) values ('c0000000-0000-4000-8000-0000000000a1', 'viewer task', 'audit')$$,
  '42501', null, 'viewer cannot add tasks'
);
select results_eq(
  $$with changed as (update public.tasks set title = 'edited' where title = 'A1 task' returning 1) select count(*)::int from changed$$,
  $$values (0)$$, 'viewer cannot edit tasks'
);
select throws_ok(
  $$insert into public.client_settings (client_id, key, value) values ('c0000000-0000-4000-8000-0000000000a1', 'x', '{}')$$,
  '42501', null, 'viewer cannot change client settings'
);
select throws_ok(
  $$insert into public.clients (workspace_id, name) values ('aaaaaaaa-0000-4000-8000-000000000000', 'Viewer client')$$,
  '42501', null, 'viewer cannot create clients'
);
select is((select count(*)::int from public.audit_events), 0, 'viewer cannot read the audit log');

-- ── Analyst of agency A limited to client A1 ────────────────────────────────
reset role;
select pg_temp.sign_in('a0000000-0000-4000-8000-000000000003');
set local role authenticated;

select results_eq('select name from public.clients order by name', $$values ('Client A1')$$, 'scoped analyst sees only assigned clients');
select results_eq('select title from public.tasks order by title', $$values ('A1 task'), ('new A1 task')$$, 'scoped analyst sees only assigned client tasks');
select throws_ok(
  $$insert into public.tasks (client_id, title, area) values ('c0000000-0000-4000-8000-0000000000a2', 'not mine', 'audit')$$,
  '42501', null, 'scoped analyst cannot add tasks to unassigned clients'
);

-- ── Admin of agency B ────────────────────────────────────────────────────────
reset role;
select pg_temp.sign_in('b0000000-0000-4000-8000-000000000001');
set local role authenticated;

select results_eq('select name from public.clients', $$values ('Client B1')$$, 'admin B sees only agency B clients');

-- ── Not signed in ────────────────────────────────────────────────────────────
reset role;
select set_config('request.jwt.claims', '', true);
set local role anon;

select is((select count(*)::int from public.clients), 0, 'anonymous visitors see no clients');
select is((select count(*)::int from public.tasks), 0, 'anonymous visitors see no tasks');

select * from finish();
rollback;
