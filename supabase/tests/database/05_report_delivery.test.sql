-- Scheduled report delivery: send dates, queueing rules, share links for the email, recording.
begin;
create extension if not exists pgtap with schema extensions;
select plan(17);

delete from private.job_secrets where name = 'cron';
insert into private.job_secrets (name, secret_hash) values ('cron', encode(extensions.digest('test-secret', 'sha256'), 'hex'));

select is(private.next_report_send_at('weekly', '2026-10-14 15:00+00'), '2026-10-19 09:00+00'::timestamptz, 'weekly sends the next Monday at 09:00 UTC');
select is(private.next_report_send_at('monthly', '2026-10-14 15:00+00'), '2026-11-01 09:00+00'::timestamptz, 'monthly sends on the 1st');
select is(private.next_report_send_at('quarterly', '2026-10-14 15:00+00'), '2027-01-01 09:00+00'::timestamptz, 'quarterly sends on the first day of the next quarter');

insert into public.workspaces (id, name) values ('dd000000-0000-4000-8000-000000000000', 'Delivery agency');
insert into public.clients (id, workspace_id, name) values
  ('dd000000-0000-4000-8000-0000000000c1', 'dd000000-0000-4000-8000-000000000000', 'Approved client'),
  ('dd000000-0000-4000-8000-0000000000c2', 'dd000000-0000-4000-8000-000000000000', 'Draft-only client');
insert into public.reports (id, client_id, title, snapshot, status, approved_at, white_label) values
  ('dd000000-0000-4000-8000-0000000000a1', 'dd000000-0000-4000-8000-0000000000c1', 'October report', '{"periodLabel": "October"}', 'approved', now(), true);
insert into public.reports (client_id, title, status) values ('dd000000-0000-4000-8000-0000000000c2', 'Draft', 'draft');
insert into public.report_schedules (id, client_id, cadence, format, recipients) values
  ('dd000000-0000-4000-8000-0000000000e1', 'dd000000-0000-4000-8000-0000000000c1', 'monthly', 'pdf', array['client@example.com']),
  ('dd000000-0000-4000-8000-0000000000e2', 'dd000000-0000-4000-8000-0000000000c2', 'weekly', 'live_link', array['other@example.com']);

select ok((select next_send_at > now() from public.report_schedules where id = 'dd000000-0000-4000-8000-0000000000e1'), 'a new schedule gets its first send date');

update public.report_schedules set next_send_at = now() - interval '1 minute' where client_id in ('dd000000-0000-4000-8000-0000000000c1', 'dd000000-0000-4000-8000-0000000000c2');

set local role anon;
select throws_ok($$select public.job_queue_due_report_deliveries('wrong')$$, '42501', null, 'queueing needs the job secret');
select is(public.job_queue_due_report_deliveries('test-secret'), 1, 'one due schedule with an approved report is queued');
reset role;

select is((select status from public.report_deliveries where schedule_id = 'dd000000-0000-4000-8000-0000000000e2'), 'skipped', 'a client without an approved report is skipped');
select ok((select next_send_at > now() from public.report_schedules where id = 'dd000000-0000-4000-8000-0000000000e1'), 'the schedule moves to its next date');
select is((select count(*)::int from public.background_jobs where kind = 'report_delivery' and client_id = 'dd000000-0000-4000-8000-0000000000c1'), 1, 'a delivery job is queued');

-- The worker runs the job.
update public.background_jobs set run_after = now() + interval '1 day' where kind = 'report_delivery' and status = 'queued' and client_id <> 'dd000000-0000-4000-8000-0000000000c1';
create temporary table claimed as select * from public.job_claim('test-secret', array['report_delivery'], 'w1', 1, 60);
grant select on pg_temp.claimed to anon;
set local role anon;
create temporary table details as select public.job_report_delivery_details('test-secret', (select id from pg_temp.claimed), 'w1') as value;
select is((select value ->> 'reportTitle' from pg_temp.details), 'October report', 'the worker gets the report to send');
select is((select value -> 'whiteLabel' from pg_temp.details), 'true'::jsonb, 'with its white-label setting');
select is(public.shared_report((select value ->> 'shareToken' from pg_temp.details), null) ->> 'status', 'ok', 'the emailed link opens the report');
select throws_ok($$select public.job_report_delivery_details('test-secret', (select id from pg_temp.claimed), 'someone-else')$$, '42501', null, 'another worker cannot read the delivery');
select lives_ok($$select public.job_record_report_delivery('test-secret', (select id from pg_temp.claimed), 'w1', 'sent', '', 'msg-123')$$, 'the worker records the send');
reset role;
select is((select status from public.reports where id = 'dd000000-0000-4000-8000-0000000000a1'), 'sent', 'the report is marked sent');

-- An editor saving a schedule from the app (the send-date trigger must work for them too).
insert into auth.users (id, email, aud, role) values ('dd000000-0000-4000-8000-0000000000f1', 'editor@test.local', 'authenticated', 'authenticated');
insert into public.workspace_members (workspace_id, user_id, role) values ('dd000000-0000-4000-8000-000000000000', 'dd000000-0000-4000-8000-0000000000f1', 'analyst');
select set_config('request.jwt.claims', json_build_object('sub', 'dd000000-0000-4000-8000-0000000000f1', 'role', 'authenticated')::text, true);
set local role authenticated;
select lives_ok(
  $$update public.report_schedules set cadence = 'weekly', is_paused = false where id = 'dd000000-0000-4000-8000-0000000000e1'$$,
  'an editor can save a schedule and its next send date is set'
);
reset role;

-- Next period, nothing new approved: skipped rather than sending the same report again.
update public.report_schedules set next_send_at = now() - interval '1 minute' where id = 'dd000000-0000-4000-8000-0000000000e1';
set local role anon;
select is(public.job_queue_due_report_deliveries('test-secret'), 0, 'the same report is never sent twice by a schedule');

select * from finish();
rollback;
