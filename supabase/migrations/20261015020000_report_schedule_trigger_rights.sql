-- The trigger that sets a schedule's next send date runs while an editor saves the schedule and
-- calls a private helper (execute revoked from public). Running it with its owner's rights makes
-- that independent of how Postgres treats the helper call; it only computes a date.
alter function private.schedule_report_send() security definer;
