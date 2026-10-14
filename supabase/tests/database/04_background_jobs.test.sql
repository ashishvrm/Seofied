-- The job queue: secret-gated worker functions, row-locked claiming, leases, retries with backoff,
-- dead jobs, dedupe, and who can see jobs.
begin;
create extension if not exists pgtap with schema extensions;
select plan(22);

-- A known job secret for this transaction only.
delete from private.job_secrets where name = 'cron';
insert into private.job_secrets (name, secret_hash) values ('cron', encode(extensions.digest('test-secret', 'sha256'), 'hex'));

insert into auth.users (id, email, aud, role) values
  ('a1000000-0000-4000-8000-000000000001', 'jobs-a@test.local', 'authenticated', 'authenticated'),
  ('b1000000-0000-4000-8000-000000000001', 'jobs-b@test.local', 'authenticated', 'authenticated');
insert into public.workspaces (id, name) values
  ('aa100000-0000-4000-8000-000000000000', 'Jobs A'),
  ('bb100000-0000-4000-8000-000000000000', 'Jobs B');
insert into public.workspace_members (workspace_id, user_id, role) values
  ('aa100000-0000-4000-8000-000000000000', 'a1000000-0000-4000-8000-000000000001', 'admin'),
  ('bb100000-0000-4000-8000-000000000000', 'b1000000-0000-4000-8000-000000000001', 'admin');
insert into public.clients (id, workspace_id, name) values
  ('c1000000-0000-4000-8000-0000000000a1', 'aa100000-0000-4000-8000-000000000000', 'Jobs client A');

select private.enqueue_job('test_kind', 'aa100000-0000-4000-8000-000000000000', 'c1000000-0000-4000-8000-0000000000a1', '{"n": 1}', 'dedupe-1', now(), 2);
select is(
  private.enqueue_job('test_kind', 'aa100000-0000-4000-8000-000000000000', 'c1000000-0000-4000-8000-0000000000a1', '{"n": 2}', 'dedupe-1', now(), 2),
  (select id from public.background_jobs where dedupe_key = 'dedupe-1'),
  'a live job with the same dedupe key is reused, not duplicated'
);
select private.enqueue_job('test_kind', 'aa100000-0000-4000-8000-000000000000', null, '{"n": 3}', null, now() + interval '1 hour', 3);
select private.enqueue_job('other_kind', 'aa100000-0000-4000-8000-000000000000', null, '{}', null, now(), 3);

-- Job ids, collected before acting as the worker (which by design can't read the table).
create temporary table job_ids as
  select coalesce(dedupe_key, kind) as name, id from public.background_jobs where kind in ('test_kind', 'other_kind') and (dedupe_key is not null or kind = 'other_kind');
grant select on pg_temp.job_ids to anon, authenticated;

-- Workers act without a session.
set local role anon;

select throws_ok($$select * from public.job_claim('wrong', array['test_kind'], 'w1', 5, 60)$$, '42501', null, 'claiming needs the job secret');
select throws_ok($$select * from public.job_claim('test-secret', array['test_kind'], '', 5, 60)$$, '22023', null, 'claiming needs a worker id');

select results_eq(
  $$select payload ->> 'n', attempts from public.job_claim('test-secret', array['test_kind'], 'w1', 5, 60)$$,
  $$values ('1', 1)$$,
  'only ready jobs of the asked kinds are handed out, with their attempt counted'
);
select is((select count(*)::int from public.job_claim('test-secret', array['test_kind'], 'w2', 5, 60)), 0, 'a claimed job is not handed out twice');

select ok(public.job_heartbeat('test-secret', (select id from pg_temp.job_ids where name = 'dedupe-1'), 'w1', 120, '{"pages": 10}'), 'the owner can extend the lease');
select ok(not public.job_heartbeat('test-secret', (select id from pg_temp.job_ids where name = 'dedupe-1'), 'w2', 120, null), 'another worker cannot');
reset role;
select is((select progress ->> 'pages' from public.background_jobs where dedupe_key = 'dedupe-1'), '10', 'heartbeats record progress');
set local role anon;

-- Retry with backoff, then fail for good.
select is(public.job_fail('test-secret', (select id from pg_temp.job_ids where name = 'dedupe-1'), 'w1', 'timeout', true), 'queued', 'a retryable failure goes back in the queue');
reset role;
select ok(
  (select run_after between now() + interval '25 seconds' and now() + interval '35 seconds' from public.background_jobs where dedupe_key = 'dedupe-1'),
  'the first retry waits about 30 seconds'
);
update public.background_jobs set run_after = now() where dedupe_key = 'dedupe-1';
set local role anon;
select is((select attempts from public.job_claim('test-secret', array['test_kind'], 'w1', 1, 60)), 2, 'the retry is claimed as attempt 2');
select is(public.job_fail('test-secret', (select id from pg_temp.job_ids where name = 'dedupe-1'), 'w1', 'timeout again', true), 'failed', 'out of attempts, the job fails for good');
select is(public.job_fail('test-secret', (select id from pg_temp.job_ids where name = 'dedupe-1'), 'w1', 'late', true), null, 'a finished job cannot be failed again');

-- A worker that dies: its lease lapses and the job is handed out again.
select is((select count(*)::int from public.job_claim('test-secret', array['other_kind'], 'w-dead', 1, 60)), 1, 'a worker claims a job');
reset role;
update public.background_jobs set lease_expires_at = now() - interval '1 second' where kind = 'other_kind';
set local role anon;
select results_eq($$select attempts from public.job_claim('test-secret', array['other_kind'], 'w-alive', 1, 60)$$, $$values (2)$$, 'an expired lease is handed to another worker');
select ok(not public.job_complete('test-secret', (select id from pg_temp.job_ids where name = 'other_kind'), 'w-dead', null), 'the dead worker can no longer complete it');
select ok(public.job_complete('test-secret', (select id from pg_temp.job_ids where name = 'other_kind'), 'w-alive', '{"ok": true}'), 'the new owner completes it');
reset role;
select is((select status from public.background_jobs where kind = 'other_kind'), 'succeeded', 'the job is recorded as succeeded');

-- Visibility and direct writes.
select set_config('request.jwt.claims', json_build_object('sub', 'a1000000-0000-4000-8000-000000000001', 'role', 'authenticated')::text, true);
set local role authenticated;
select is((select count(*)::int from public.background_jobs), 3, 'members see their workspace and client jobs');
select throws_ok($$insert into public.background_jobs (kind, workspace_id) values ('sneaky', 'aa100000-0000-4000-8000-000000000000')$$, '42501', null, 'people cannot add jobs directly');
select throws_ok($$update public.background_jobs set status = 'succeeded'$$, '42501', null, 'people cannot change jobs directly');

reset role;
select set_config('request.jwt.claims', json_build_object('sub', 'b1000000-0000-4000-8000-000000000001', 'role', 'authenticated')::text, true);
set local role authenticated;
select is((select count(*)::int from public.background_jobs), 0, 'another agency sees none of them');

select * from finish();
rollback;
