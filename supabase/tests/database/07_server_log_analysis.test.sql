-- Server log analysis: who can upload and queue logs, link checks, and the worker's two calls.
begin;
create extension if not exists pgtap with schema extensions;
select plan(19);

delete from private.job_secrets where name = 'cron';
insert into private.job_secrets (name, secret_hash) values ('cron', encode(extensions.digest('test-secret', 'sha256'), 'hex'));

insert into public.workspaces (id, name) values
  ('ee000000-0000-4000-8000-000000000000', 'Log agency'),
  ('ee000000-0000-4000-8000-000000000001', 'Other agency');
insert into public.clients (id, workspace_id, name) values
  ('ee000000-0000-4000-8000-0000000000c1', 'ee000000-0000-4000-8000-000000000000', 'Logged client'),
  ('ee000000-0000-4000-8000-0000000000c2', 'ee000000-0000-4000-8000-000000000001', 'Someone else’s client');
insert into auth.users (id, email, aud, role) values
  ('ee000000-0000-4000-8000-0000000000f1', 'log-editor@test.local', 'authenticated', 'authenticated'),
  ('ee000000-0000-4000-8000-0000000000f2', 'log-viewer@test.local', 'authenticated', 'authenticated');
insert into public.workspace_members (workspace_id, user_id, role, client_scope) values
  ('ee000000-0000-4000-8000-000000000000', 'ee000000-0000-4000-8000-0000000000f1', 'analyst', 'all'),
  ('ee000000-0000-4000-8000-000000000000', 'ee000000-0000-4000-8000-0000000000f2', 'client_viewer', 'all');

select ok((select not public from storage.buckets where id = 'server-logs'), 'the log bucket is private');

-- The editor uploads into the client's folder.
select set_config('request.jwt.claims', json_build_object('sub', 'ee000000-0000-4000-8000-0000000000f1', 'role', 'authenticated')::text, true);
set local role authenticated;
select lives_ok(
  $$insert into storage.objects (bucket_id, name, owner_id) values ('server-logs', 'ee000000-0000-4000-8000-0000000000c1/a/access.log', 'ee000000-0000-4000-8000-0000000000f1')$$,
  'an editor can upload to their client’s folder'
);
select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('server-logs', 'ee000000-0000-4000-8000-0000000000c2/a/access.log')$$,
  '42501', null, 'but not to another workspace’s client'
);
select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('server-logs', 'not-a-client/access.log')$$,
  '42501', null, 'or to a folder that is not a client'
);
select throws_ok(
  $$select public.queue_log_analysis('ee000000-0000-4000-8000-0000000000c1', 'ee000000-0000-4000-8000-0000000000c2/a/access.log', 'access.log', 100,
     'http://127.0.0.1:54321/storage/v1/object/sign/server-logs/ee000000-0000-4000-8000-0000000000c2/a/access.log?token=x')$$,
  '22023', null, 'a file outside the client’s folder cannot be queued'
);
select throws_ok(
  $$select public.queue_log_analysis('ee000000-0000-4000-8000-0000000000c1', 'ee000000-0000-4000-8000-0000000000c1/a/access.log', 'access.log', 100, 'https://evil.example/x')$$,
  '22023', null, 'the download link must be for the uploaded file'
);
create temporary table queued as select public.queue_log_analysis('ee000000-0000-4000-8000-0000000000c1', 'ee000000-0000-4000-8000-0000000000c1/a/access.log', 'access.log', 100,
  'http://127.0.0.1:54321/storage/v1/object/sign/server-logs/ee000000-0000-4000-8000-0000000000c1/a/access.log?token=x') as id;
select is((select status from public.server_log_analyses where id = (select id from pg_temp.queued)), 'queued', 'an editor queues the analysis');
select throws_ok($$update public.server_log_analyses set status = 'completed'$$, '42501', null, 'members cannot write results themselves');
reset role;

select is((select count(*)::int from public.background_jobs where kind = 'log_analysis' and client_id = 'ee000000-0000-4000-8000-0000000000c1'), 1, 'a log analysis job is queued');

-- A client viewer reads but cannot queue.
select set_config('request.jwt.claims', json_build_object('sub', 'ee000000-0000-4000-8000-0000000000f2', 'role', 'authenticated')::text, true);
set local role authenticated;
select is((select count(*)::int from public.server_log_analyses where client_id = 'ee000000-0000-4000-8000-0000000000c1'), 1, 'a viewer sees the analysis');
select throws_ok(
  $$select public.queue_log_analysis('ee000000-0000-4000-8000-0000000000c1', 'ee000000-0000-4000-8000-0000000000c1/a/access.log', 'access.log', 100,
     'http://127.0.0.1:54321/storage/v1/object/sign/server-logs/ee000000-0000-4000-8000-0000000000c1/a/access.log?token=x')$$,
  '42501', null, 'a viewer cannot queue an analysis'
);
reset role;

-- The worker runs it.
update public.background_jobs set run_after = now() + interval '1 day' where kind = 'log_analysis' and status = 'queued' and client_id <> 'ee000000-0000-4000-8000-0000000000c1';
create temporary table claimed as select * from public.job_claim('test-secret', array['log_analysis'], 'w1', 1, 60);
grant select on pg_temp.claimed to anon;
set local role anon;
select throws_ok($$select * from public.job_log_analysis_source('wrong', (select id from pg_temp.claimed), 'w1')$$, '42501', null, 'the worker needs the job secret');
select throws_ok($$select * from public.job_log_analysis_source('test-secret', (select id from pg_temp.claimed), 'w2')$$, '42501', null, 'and must hold the job');
select is((select file_name from public.job_log_analysis_source('test-secret', (select id from pg_temp.claimed), 'w1')), 'access.log', 'the worker gets the file to read');
select lives_ok(
  $$select public.job_save_log_analysis('test-secret', (select id from pg_temp.claimed), 'w1', 'completed', '', '{"bots": []}', now() - interval '1 day', now(), 10, 9)$$,
  'the worker saves the results'
);
reset role;
select is(
  (select row(status, source_url, parsed_lines)::text from public.server_log_analyses where id = (select id from pg_temp.queued)),
  '(completed,"",9)', 'the analysis is completed and the download link is discarded'
);


-- The editor's browser deletes the raw file and records it; a viewer cannot.
select set_config('request.jwt.claims', json_build_object('sub', 'ee000000-0000-4000-8000-0000000000f2', 'role', 'authenticated')::text, true);
set local role authenticated;
select throws_ok($$select public.mark_log_file_removed((select id from pg_temp.queued))$$, '42501', null, 'a viewer cannot mark the file removed');
reset role;
select set_config('request.jwt.claims', json_build_object('sub', 'ee000000-0000-4000-8000-0000000000f1', 'role', 'authenticated')::text, true);
set local role authenticated;
select lives_ok($$select public.mark_log_file_removed((select id from pg_temp.queued))$$, 'an editor records that the raw file is gone');
select public.queue_log_analysis('ee000000-0000-4000-8000-0000000000c1', 'ee000000-0000-4000-8000-0000000000c1/b/' || n || '.log', n || '.log', 100,
  'http://127.0.0.1:54321/storage/v1/object/sign/server-logs/ee000000-0000-4000-8000-0000000000c1/b/' || n || '.log?token=x') from generate_series(1, 3) n;
select throws_ok(
  $$select public.queue_log_analysis('ee000000-0000-4000-8000-0000000000c1', 'ee000000-0000-4000-8000-0000000000c1/b/4.log', '4.log', 100,
     'http://127.0.0.1:54321/storage/v1/object/sign/server-logs/ee000000-0000-4000-8000-0000000000c1/b/4.log?token=x')$$,
  '54000', null, 'at most three analyses wait per client'
);
reset role;

select * from finish();
rollback;
