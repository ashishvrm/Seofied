-- Structural security rules that must hold for every table and function, including ones added later.
begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

select is(
  (select coalesce(array_agg(c.relname::text order by c.relname), '{}')
     from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relrowsecurity),
  '{}'::text[],
  'every public table has row level security enabled'
);

select is(
  (select coalesce(array_agg(c.relname::text order by c.relname), '{}')
     from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p')
      and not exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname)),
  '{}'::text[],
  'every public table has at least one policy (no table is silently unreachable)'
);

select is(
  (select coalesce(array_agg(distinct tablename::text order by tablename::text), '{}')
     from pg_policies where schemaname = 'public' and (roles && array['anon', 'public']::name[])),
  '{}'::text[],
  'no policy is granted to anonymous or public roles'
);

select is(
  (select coalesce(array_agg(n.nspname || '.' || p.proname order by 1), '{}')
     from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('public', 'private') and p.prosecdef
      and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) setting where setting like 'search_path=%')),
  '{}'::text[],
  'every security definer function pins its search_path'
);

select is(
  (select coalesce(array_agg(c.table_name::text order by c.table_name), '{}')
     from information_schema.columns c
    where c.table_schema = 'public' and c.column_name = 'client_id'
      and c.table_name not in ('audit_events', 'notifications', 'team_member_clients')
      and not exists (
        select 1 from pg_policies p
         where p.schemaname = 'public' and p.tablename = c.table_name and p.cmd in ('SELECT', 'ALL')
           and p.qual ~ '(is_client_member|can_edit_client)')),
  '{}'::text[],
  'every client-scoped table filters reads by client membership'
);

select is(
  (select coalesce(array_agg(p.proname::text order by p.proname), '{}')
     from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and has_function_privilege('anon', p.oid, 'execute')),
  array[
    'api_client_keywords', 'api_clients', 'claim_scheduled_site_audit', 'job_apply_subscription_event', 'job_claim', 'job_complete', 'job_fail', 'job_finish_social_post',
    'job_google_sync_targets', 'job_heartbeat', 'job_log_analysis_source', 'job_mark_google_connection_failed', 'job_mention_query', 'job_queue_due_mention_polls', 'job_queue_due_report_deliveries', 'job_queue_due_social_posts', 'job_queue_scheduled_site_audit',
    'job_record_report_delivery', 'job_record_social_target', 'job_report_delivery_details', 'job_save_google_sync', 'job_save_log_analysis', 'job_save_mentions',
    'job_site_audit_handoff', 'job_social_publish_targets', 'shared_report', 'site_audit_worker_fail',
    'site_audit_worker_finish', 'site_audit_worker_progress', 'site_audit_worker_save_checks',
    'site_audit_worker_save_page_speed', 'site_audit_worker_save_pages', 'social_review', 'social_review_decide'
  ]::text[],
  'only the token-, key- or secret-gated functions are callable without signing in (review any addition)'
);

select ok(
  not has_schema_privilege('anon', 'private', 'usage')
    and not has_table_privilege('authenticated', 'private.job_secrets', 'select'),
  'anonymous callers cannot reach private helpers, and signed-in users cannot read job secrets'
);

select * from finish();
rollback;
