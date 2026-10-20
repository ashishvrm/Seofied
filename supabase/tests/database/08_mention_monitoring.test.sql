-- Mention monitoring: who manages queries and triages mentions, validation, and the worker's calls.
begin;
create extension if not exists pgtap with schema extensions;
select plan(19);

delete from private.job_secrets where name = 'cron';
insert into private.job_secrets (name, secret_hash) values ('cron', encode(extensions.digest('test-secret', 'sha256'), 'hex'));

insert into public.workspaces (id, name) values ('ff000000-0000-4000-8000-000000000000', 'Mention agency');
insert into public.clients (id, workspace_id, name, primary_domain) values
  ('ff000000-0000-4000-8000-0000000000c1', 'ff000000-0000-4000-8000-000000000000', 'Halcyon', 'halcyon.example');
insert into public.client_sites (client_id, domain, label) values ('ff000000-0000-4000-8000-0000000000c1', 'shop.halcyon.example', 'Shop');
insert into auth.users (id, email, aud, role) values
  ('ff000000-0000-4000-8000-0000000000f1', 'mention-editor@test.local', 'authenticated', 'authenticated'),
  ('ff000000-0000-4000-8000-0000000000f2', 'mention-viewer@test.local', 'authenticated', 'authenticated');
insert into public.workspace_members (workspace_id, user_id, role, client_scope) values
  ('ff000000-0000-4000-8000-000000000000', 'ff000000-0000-4000-8000-0000000000f1', 'analyst', 'all'),
  ('ff000000-0000-4000-8000-000000000000', 'ff000000-0000-4000-8000-0000000000f2', 'client_viewer', 'all');

select set_config('request.jwt.claims', json_build_object('sub', 'ff000000-0000-4000-8000-0000000000f1', 'role', 'authenticated')::text, true);
set local role authenticated;
select lives_ok(
  $$insert into public.mention_queries (client_id, name, terms, context_terms) values ('ff000000-0000-4000-8000-0000000000c1', 'Brand', array['Halcyon Health'], array['clinic', 'therapy'])$$,
  'an editor adds a query'
);
select throws_ok(
  $$insert into public.mention_queries (client_id, name, terms) values ('ff000000-0000-4000-8000-0000000000c1', 'Too short', array['x'])$$,
  '23514', null, 'terms need at least two characters'
);
select throws_ok(
  $$insert into public.mention_queries (client_id, name, terms, feed_urls) values ('ff000000-0000-4000-8000-0000000000c1', 'Feed', array['halcyon'], array['http://insecure.example/feed'])$$,
  '23514', null, 'feeds must be https'
);
select throws_ok(
  $$insert into public.mention_queries (client_id, name, terms, sources) values ('ff000000-0000-4000-8000-0000000000c1', 'Odd', array['halcyon'], array['tiktok'])$$,
  '23514', null, 'only known sources'
);
select throws_ok(
  $$update public.mention_queries set last_polled_at = now() where name = 'Brand'$$,
  '42501', null, 'members cannot touch poll bookkeeping'
);
select throws_ok(
  $$insert into public.mentions (client_id, query_id, source, url, url_hash) select client_id, id, 'news', 'https://x.example', 'h' from public.mention_queries where name = 'Brand'$$,
  '42501', null, 'members cannot invent mentions'
);
select lives_ok(
  $$insert into public.mention_queries (client_id, name, terms) select 'ff000000-0000-4000-8000-0000000000c1', 'Extra ' || n, array['term ' || n] from generate_series(1, 9) n$$,
  'up to ten queries'
);
select throws_ok(
  $$insert into public.mention_queries (client_id, name, terms) values ('ff000000-0000-4000-8000-0000000000c1', 'Eleventh', array['eleventh'])$$,
  '23514', null, 'but not eleven'
);
reset role;

-- The worker polls the brand query.
delete from public.mention_queries where client_id = 'ff000000-0000-4000-8000-0000000000c1' and name like 'Extra %';
update public.mention_queries set last_polled_at = now() where client_id <> 'ff000000-0000-4000-8000-0000000000c1';
set local role anon;
select throws_ok($$select public.job_queue_due_mention_polls('wrong')$$, '42501', null, 'queueing polls needs the job secret');
select is(public.job_queue_due_mention_polls('test-secret'), 1, 'the due query is queued');
select is(public.job_queue_due_mention_polls('test-secret'), 0, 'and not again within the hour');
reset role;

update public.background_jobs set run_after = now() + interval '1 day' where kind = 'mention_poll' and status = 'queued' and client_id <> 'ff000000-0000-4000-8000-0000000000c1';
create temporary table claimed as select * from public.job_claim('test-secret', array['mention_poll'], 'w1', 1, 60);
grant select on pg_temp.claimed to anon;
set local role anon;
create temporary table query as select public.job_mention_query('test-secret', (select id from pg_temp.claimed), 'w1') as value;
select is((select value -> 'clientDomains' from pg_temp.query), '["halcyon.example", "shop.halcyon.example"]'::jsonb, 'the worker gets the client’s domains');
select is((select value -> 'contextTerms' from pg_temp.query), '["clinic", "therapy"]'::jsonb, 'and its context terms');
select is(
  public.job_save_mentions('test-secret', (select id from pg_temp.claimed), 'w1', '[
    {"source": "news", "url": "https://news.example/a", "title": "Halcyon Health opens a clinic", "domain": "News.Example", "has_link": false},
    {"source": "news", "url": "https://news.example/a", "title": "Duplicate"},
    {"source": "bluesky", "url": "https://bsky.app/x", "title": "Not a source of this query"},
    {"source": "news", "url": "javascript:alert(1)", "title": "Bad URL"}
  ]'::jsonb),
  1, 'only new, valid mentions from the query’s sources are saved'
);
select throws_ok($$select public.job_save_mentions('test-secret', (select id from pg_temp.claimed), 'w2', '[]')$$, '42501', null, 'another worker cannot save');
reset role;
select is((select domain from public.mentions where client_id = 'ff000000-0000-4000-8000-0000000000c1'), 'news.example', 'domains are stored lower-case');
select is((select reach from public.mentions where client_id = 'ff000000-0000-4000-8000-0000000000c1'), null, 'a mention without a reach figure stays unknown, not zero');
select is((select count(*)::int from public.alerts where client_id = 'ff000000-0000-4000-8000-0000000000c1' and target_screen = 'mentions'), 1, 'the team is alerted');

-- A viewer reads but cannot triage.
select set_config('request.jwt.claims', json_build_object('sub', 'ff000000-0000-4000-8000-0000000000f2', 'role', 'authenticated')::text, true);
set local role authenticated;
update public.mentions set status = 'handled' where client_id = 'ff000000-0000-4000-8000-0000000000c1';
reset role;
select is((select status from public.mentions where client_id = 'ff000000-0000-4000-8000-0000000000c1'), 'new', 'a viewer’s triage changes nothing');

select * from finish();
rollback;
