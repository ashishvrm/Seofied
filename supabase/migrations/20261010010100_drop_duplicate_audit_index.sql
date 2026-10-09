-- audit_events_workspace_time_idx covers the same columns; the advisor flagged this one as a duplicate.
drop index if exists public.audit_events_workspace_idx;
