-- Completed audits raise alerts when health falls, new errors appear, or health rises.
begin;
create extension if not exists pgtap with schema extensions;
select plan(6);

insert into public.workspaces (id, name) values ('ab000000-0000-4000-8000-000000000000', 'Alerts agency');
insert into public.clients (id, workspace_id, name) values ('ab000000-0000-4000-8000-0000000000c1', 'ab000000-0000-4000-8000-000000000000', 'Alerts client');

create function pg_temp.audit(p_id uuid, p_days_ago integer, p_health smallint, p_errors integer) returns void language sql as $$
  insert into public.site_audits (id, client_id, status, trigger, settings, started_at, health_score, error_count)
  values (p_id, 'ab000000-0000-4000-8000-0000000000c1', 'running', 'manual', '{}', now() - make_interval(days => p_days_ago), p_health, p_errors);
$$;
create function pg_temp.complete(p_id uuid) returns void language sql as $$
  update public.site_audits set status = 'completed', finished_at = now() where id = p_id;
$$;
create function pg_temp.alerts() returns setof public.alerts language sql as $$
  select * from public.alerts where client_id = 'ab000000-0000-4000-8000-0000000000c1' order by created_at, title;
$$;

select pg_temp.audit('ab000000-0000-4000-8000-0000000000a1', 30, 82::smallint, 4);
insert into public.site_audit_checks (audit_id, client_id, check_key, severity, category, affected_count)
values ('ab000000-0000-4000-8000-0000000000a1', 'ab000000-0000-4000-8000-0000000000c1', 'http_4xx', 'error', 'crawlability', 4);
select pg_temp.complete('ab000000-0000-4000-8000-0000000000a1');
select is((select count(*)::int from pg_temp.alerts()), 0, 'a first audit has nothing to compare with');

-- Second audit: health falls 12 points and a new kind of error appears.
select pg_temp.audit('ab000000-0000-4000-8000-0000000000a2', 7, 70::smallint, 15);
insert into public.site_audit_checks (audit_id, client_id, check_key, severity, category, affected_count) values
  ('ab000000-0000-4000-8000-0000000000a2', 'ab000000-0000-4000-8000-0000000000c1', 'http_4xx', 'error', 'crawlability', 5),
  ('ab000000-0000-4000-8000-0000000000a2', 'ab000000-0000-4000-8000-0000000000c1', 'http_5xx', 'error', 'crawlability', 10);
select pg_temp.complete('ab000000-0000-4000-8000-0000000000a2');
select is((select title from pg_temp.alerts() limit 1), 'Site health fell from 82 to 70', 'a fall in health raises an alert');
select is((select severity::text from pg_temp.alerts() limit 1), 'high', 'a 12-point fall is high severity');
select matches((select message from pg_temp.alerts() limit 1), '^1 kind of error appeared since .+\. Errors now affect 15 pages \(4 before\)\.', 'the message says what changed');

-- Third audit: health rises; good news.
select pg_temp.audit('ab000000-0000-4000-8000-0000000000a3', 1, 88::smallint, 1);
select pg_temp.complete('ab000000-0000-4000-8000-0000000000a3');
select is((select severity::text from pg_temp.alerts() where title = 'Site health rose from 70 to 88'), 'good_news', 'a rise in health is good news');

-- Completing an already completed audit again doesn't repeat the alert.
update public.site_audits set status = 'completed' where id = 'ab000000-0000-4000-8000-0000000000a3';
select is((select count(*)::int from pg_temp.alerts()), 2, 'alerts are raised once per audit');

select * from finish();
rollback;
