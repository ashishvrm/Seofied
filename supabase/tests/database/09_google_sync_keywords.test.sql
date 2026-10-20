-- The daily Google sync: Search Console targets carry the tracked keywords; the keyword history is saved.
begin;
create extension if not exists pgtap with schema extensions;
select plan(4);

delete from private.job_secrets where name = 'cron';
insert into private.job_secrets (name, secret_hash) values ('cron', encode(extensions.digest('test-secret', 'sha256'), 'hex'));

insert into public.workspaces (id, name) values ('99000000-0000-4000-8000-000000000000', 'Sync agency');
insert into public.clients (id, workspace_id, name) values ('99000000-0000-4000-8000-0000000000c1', '99000000-0000-4000-8000-000000000000', 'Synced client');
insert into public.google_connections (id, workspace_id, google_email, encrypted_refresh_token, status)
values ('99000000-0000-4000-8000-0000000000a1', '99000000-0000-4000-8000-000000000000', 'seo@agency.test', 'sealed', 'active');
insert into public.client_google_properties (client_id, connection_id, product, property_id, property_name) values
  ('99000000-0000-4000-8000-0000000000c1', '99000000-0000-4000-8000-0000000000a1', 'search_console', 'sc-domain:synced.example', 'synced.example'),
  ('99000000-0000-4000-8000-0000000000c1', '99000000-0000-4000-8000-0000000000a1', 'ga4', 'properties/1', 'Synced GA4');
insert into public.tracked_keywords (client_id, keyword) values
  ('99000000-0000-4000-8000-0000000000c1', 'therapy leeds'),
  ('99000000-0000-4000-8000-0000000000c1', 'counselling near me');
-- Other local targets aren't due, so only this client's come back.
update public.client_google_properties set last_synced_at = now() where client_id <> '99000000-0000-4000-8000-0000000000c1';

set local role anon;
select is(
  (select tracked_keywords from public.job_google_sync_targets('test-secret', 50) where client_id = '99000000-0000-4000-8000-0000000000c1' and product = 'search_console'),
  array['therapy leeds', 'counselling near me'],
  'Search Console targets carry the tracked keywords'
);
select is(
  (select tracked_keywords from public.job_google_sync_targets('test-secret', 50) where client_id = '99000000-0000-4000-8000-0000000000c1' and product = 'ga4'),
  '{}'::text[],
  'GA4 targets don’t'
);
select lives_ok(
  $$select public.job_save_google_sync('test-secret', '99000000-0000-4000-8000-0000000000c1', 'search_console',
    '[{"key": "rankings.searchConsoleHistory", "source": "Google Search Console", "data": {"dates": [], "keywords": []}},
      {"key": "not.allowed", "source": "x", "data": {}}]'::jsonb, '')$$,
  'the worker saves the keyword history'
);
reset role;
select is(
  (select array_agg(key order by key) from public.client_datasets where client_id = '99000000-0000-4000-8000-0000000000c1'),
  array['rankings.searchConsoleHistory'],
  'only known dataset keys are stored'
);

select * from finish();
rollback;
