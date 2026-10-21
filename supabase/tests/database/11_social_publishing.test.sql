-- Social publishing: sealed tokens stay hidden, status rules, client review by link, worker publishing.
begin;
create extension if not exists pgtap with schema extensions;
select plan(21);

delete from private.job_secrets where name = 'cron';
insert into private.job_secrets (name, secret_hash) values ('cron', encode(extensions.digest('test-secret', 'sha256'), 'hex'));

insert into public.workspaces (id, name) values ('50000000-0000-4000-8000-000000000000', 'Social agency');
insert into public.clients (id, workspace_id, name) values
  ('50000000-0000-4000-8000-0000000000c1', '50000000-0000-4000-8000-000000000000', 'Posting client'),
  ('50000000-0000-4000-8000-0000000000c2', '50000000-0000-4000-8000-000000000000', 'Other client');
insert into auth.users (id, email, aud, role) values ('50000000-0000-4000-8000-0000000000f1', 'social-editor@test.local', 'authenticated', 'authenticated');
insert into public.workspace_members (workspace_id, user_id, role) values ('50000000-0000-4000-8000-000000000000', '50000000-0000-4000-8000-0000000000f1', 'analyst');

select set_config('request.jwt.claims', json_build_object('sub', '50000000-0000-4000-8000-0000000000f1', 'role', 'authenticated')::text, true);
set local role authenticated;
select is(
  public.save_social_accounts('50000000-0000-4000-8000-0000000000c1', '[
    {"network": "linkedin", "external_id": "urn:li:organization:1", "name": "Posting Co", "sealed_token": "v1:sealed"},
    {"network": "facebook", "external_id": "111", "name": "Posting Co page", "sealed_token": "v1:sealed2"}
  ]'::jsonb),
  2, 'an editor connects accounts'
);
select throws_ok($$select sealed_token from public.social_accounts$$, '42501', null, 'sealed tokens can’t be read');
select is((select count(*)::int from public.social_accounts where client_id = '50000000-0000-4000-8000-0000000000c1'), 2, 'but the accounts can');

insert into public.social_posts (client_id, title) values ('50000000-0000-4000-8000-0000000000c1', 'Launch');
create temporary table post as select id from public.social_posts where client_id = '50000000-0000-4000-8000-0000000000c1' and title = 'Launch';
grant select on pg_temp.post to anon;
insert into public.social_post_targets (post_id, client_id, account_id, body)
select (select id from pg_temp.post), '50000000-0000-4000-8000-0000000000c1', id, 'We’re live!' from public.social_accounts where client_id = '50000000-0000-4000-8000-0000000000c1';
select is((select count(*)::int from public.social_post_targets where post_id = (select id from pg_temp.post)), 2, 'a post targets both accounts');
select throws_ok(
  $$insert into public.social_posts (client_id, title, status) values ('50000000-0000-4000-8000-0000000000c1', 'Sneaky', 'approved')$$,
  '23514', null, 'people can’t mark a post approved themselves'
);
select throws_ok(
  $$update public.social_posts set status = 'scheduled', scheduled_at = now() - interval '1 hour' where id = (select id from pg_temp.post)$$,
  '23514', null, 'scheduling needs a future time'
);
reset role;
insert into public.social_accounts (id, client_id, network, external_id, name, sealed_token)
values ('50000000-0000-4000-8000-0000000000b9', '50000000-0000-4000-8000-0000000000c2', 'linkedin', 'urn:li:organization:9', 'Other', 'x');
set local role authenticated;
select throws_ok(
  $$insert into public.social_post_targets (post_id, client_id, account_id, body) values ((select id from pg_temp.post), '50000000-0000-4000-8000-0000000000c1', '50000000-0000-4000-8000-0000000000b9', 'x')$$,
  '23514', null, 'a post can’t use another client’s account'
);
create temporary table review as select public.create_social_review_link((select id from pg_temp.post)) as token;
grant select on pg_temp.review to anon;
select is((select status from public.social_posts where id = (select id from pg_temp.post)), 'in_review', 'sending it for review');
reset role;

-- The client reviews it from the link.
set local role anon;
select is((select public.social_review(token) ->> 'clientName' from pg_temp.review), 'Posting client', 'the link shows the post');
select is((select jsonb_array_length(public.social_review(token) -> 'targets') from pg_temp.review), 2, 'with each account’s version');
select is(public.social_review('not-a-token'), null, 'a wrong link shows nothing');
select throws_ok($$select public.social_review_decide((select token from pg_temp.review), 'approve', '')$$, '22023', null, 'the reviewer gives a name');
select is((select public.social_review_decide(token, 'approve', 'Dana (client)', 'Looks great') from pg_temp.review), 'approved', 'the client approves');
select throws_ok($$select public.social_review_decide((select token from pg_temp.review), 'request_changes', 'Dana')$$, '23514', null, 'and can’t decide twice');
reset role;
select is((select count(*)::int from public.alerts where client_id = '50000000-0000-4000-8000-0000000000c1' and target_screen = 'social'), 1, 'the team is told');

-- Scheduled, then published by the worker: one account succeeds, one fails, then a retry.
set local role authenticated;
update public.social_posts set status = 'scheduled', scheduled_at = now() + interval '1 minute' where id = (select id from pg_temp.post);
reset role;
update public.social_posts set scheduled_at = now() - interval '1 second' where id = (select id from pg_temp.post);
update public.social_posts set status = 'draft' where status = 'scheduled' and client_id not in ('50000000-0000-4000-8000-0000000000c1');
set local role anon;
select is(public.job_queue_due_social_posts('test-secret'), 1, 'the due post is queued');
reset role;
update public.background_jobs set run_after = now() + interval '1 day' where kind = 'social_publish' and status = 'queued' and client_id <> '50000000-0000-4000-8000-0000000000c1';
create temporary table claimed as select * from public.job_claim('test-secret', array['social_publish'], 'w1', 1, 60);
grant select on pg_temp.claimed to anon;
set local role anon;
create temporary table targets as select jsonb_array_elements(public.job_social_publish_targets('test-secret', (select id from pg_temp.claimed), 'w1') -> 'targets') as target;
grant select on pg_temp.targets to anon;
select is((select count(*)::int from pg_temp.targets), 2, 'the worker gets both accounts, with their sealed tokens');
select public.job_record_social_target('test-secret', (select id from pg_temp.claimed), 'w1', (target ->> 'targetId')::uuid,
  case target ->> 'network' when 'linkedin' then 'published' else 'failed' end,
  'ext-1', 'https://www.linkedin.com/feed/update/urn:li:share:1', case target ->> 'network' when 'facebook' then 'Token expired' else '' end,
  target ->> 'network' = 'facebook')
from pg_temp.targets;
select is(public.job_finish_social_post('test-secret', (select id from pg_temp.claimed), 'w1'), 'partially_published', 'one of two accounts published');
select is(
  (select jsonb_array_length(public.job_social_publish_targets('test-secret', (select id from pg_temp.claimed), 'w1') -> 'targets')),
  1, 'a retry only gets the account that failed (no duplicate post)'
);
reset role;
select is((select status from public.social_accounts where network = 'facebook' and client_id = '50000000-0000-4000-8000-0000000000c1'), 'needs_reconnect', 'an expired token asks for a reconnect');

set local role authenticated;
select throws_ok(
  $$update public.social_post_targets set body = 'edited' where post_id = (select id from pg_temp.post)$$,
  '23514', null, 'published posts can’t be edited'
);
reset role;

select * from finish();
rollback;
