-- When an audit completes, compare it with the client's previous completed audit and raise an
-- alert on the Alerts screen: health fell (5+ points), new kinds of errors appeared, or health
-- rose (good news). Runs inside the database so it works however the audit was run.

create or replace function private.alert_on_audit_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_previous public.site_audits;
  v_new_error_kinds integer;
  v_drop integer;
  v_when text;
begin
  select * into v_previous from public.site_audits a
  where a.client_id = new.client_id and a.status = 'completed' and a.id <> new.id and a.started_at < new.started_at
  order by a.started_at desc
  limit 1;
  if v_previous.id is null or new.health_score is null or v_previous.health_score is null then
    return new;
  end if;

  v_when := to_char(v_previous.started_at at time zone 'utc', 'Mon FMDD');
  v_drop := v_previous.health_score - new.health_score;
  select count(*) into v_new_error_kinds
  from public.site_audit_checks c
  where c.audit_id = new.id and c.severity = 'error'
    and not exists (select 1 from public.site_audit_checks p where p.audit_id = v_previous.id and p.check_key = c.check_key);

  if v_drop >= 5 or v_new_error_kinds > 0 then
    insert into public.alerts (client_id, title, message, severity, target_screen, action_label)
    values (
      new.client_id,
      case
        when v_drop >= 5 then format('Site health fell from %s to %s', v_previous.health_score, new.health_score)
        else format('The site audit found %s new kind%s of error', v_new_error_kinds, case when v_new_error_kinds = 1 then '' else 's' end)
      end,
      concat_ws(' ',
        case when v_new_error_kinds > 0 then format('%s kind%s of error appeared since %s.', v_new_error_kinds, case when v_new_error_kinds = 1 then '' else 's' end, v_when) end,
        format('Errors now affect %s page%s (%s before).', new.error_count, case when new.error_count = 1 then '' else 's' end, v_previous.error_count),
        'See what changed under Insights.'
      ),
      (case when v_drop >= 15 then 'urgent' else 'high' end)::public.alert_severity,
      'audit',
      'See what changed'
    );
  elsif v_drop <= -5 then
    insert into public.alerts (client_id, title, message, severity, target_screen, action_label)
    values (
      new.client_id,
      format('Site health rose from %s to %s', v_previous.health_score, new.health_score),
      format('Errors now affect %s page%s (%s on %s).', new.error_count, case when new.error_count = 1 then '' else 's' end, v_previous.error_count, v_when),
      'good_news',
      'audit',
      'Open site health'
    );
  end if;
  return new;
end;
$$;

revoke all on function private.alert_on_audit_change() from public;

create trigger site_audits_alert_on_change after update of status on public.site_audits
  for each row when (new.status = 'completed' and old.status is distinct from 'completed')
  execute function private.alert_on_audit_change();
