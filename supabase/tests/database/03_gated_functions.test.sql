-- Functions callable without signing in must refuse callers without the right secret, key or token.
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

set local role anon;

select throws_ok($$select * from public.job_google_sync_targets('wrong-secret', 5)$$, '42501', null, 'Google sync targets need the job secret');
select throws_ok($$select public.job_save_google_sync('wrong-secret', gen_random_uuid(), 'ga4', '{}'::jsonb, null)$$, '42501', null, 'saving a Google sync needs the job secret');
select throws_ok($$select public.job_mark_google_connection_failed(null, gen_random_uuid(), 'x')$$, '42501', null, 'a missing job secret is refused');
select throws_ok($$select * from public.claim_scheduled_site_audit('wrong-secret')$$, '42501', null, 'claiming a scheduled audit needs the job secret');
select throws_ok(
  $$select public.site_audit_worker_progress(gen_random_uuid(), 'wrong-token', 1, 1, 'x')$$,
  null, null, 'audit worker updates need the audit''s worker token'
);
select is(public.api_clients('not-a-real-key-hash'), null, 'the public API returns nothing for an unknown key');
select is(public.shared_report('not-a-real-token', null) ->> 'status', 'unavailable', 'an unknown share token reveals nothing');
select is(public.shared_report(null, null) ->> 'status', 'unavailable', 'a missing share token reveals nothing');

select * from finish();
rollback;
