-- Scheduled report delivery: each schedule knows when it next sends; the worker queues due
-- deliveries, renders the PDF, emails it with a live link, and records what happened.
--
-- Only approved reports are ever sent, and a schedule never sends the same report twice: if the
-- team hasn't approved a new one since the last delivery, the run is skipped and says why.

alter table public.report_schedules
  add column next_send_at timestamptz,
  add column last_sent_at timestamptz,
  add column is_paused boolean not null default false;

-- First delivery: Monday 09:00 UTC (weekly), the 1st 09:00 UTC (monthly) or the first day of the next quarter.
create or replace function private.next_report_send_at(p_cadence public.report_cadence, p_after timestamptz)
returns timestamptz
language sql
immutable
set search_path = ''
as $$
  select case p_cadence
    when 'weekly' then date_trunc('week', p_after at time zone 'utc') at time zone 'utc' + interval '7 days 9 hours'
    when 'monthly' then date_trunc('month', p_after at time zone 'utc') at time zone 'utc' + interval '1 month 9 hours'
    else date_trunc('quarter', p_after at time zone 'utc') at time zone 'utc' + interval '3 months 9 hours'
  end;
$$;

create or replace function private.schedule_report_send()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' or new.cadence is distinct from old.cadence or new.next_send_at is null then
    new.next_send_at := private.next_report_send_at(new.cadence, now());
  end if;
  return new;
end;
$$;

create trigger report_schedules_next_send before insert or update on public.report_schedules
  for each row execute function private.schedule_report_send();

update public.report_schedules set next_send_at = private.next_report_send_at(cadence, now()) where next_send_at is null;

create table public.report_deliveries (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  schedule_id uuid references public.report_schedules (id) on delete set null,
  report_id uuid references public.reports (id) on delete set null,
  recipients text[] not null default '{}' check (cardinality(recipients) <= 50),
  format public.report_format not null,
  status text not null default 'queued' check (status in ('queued', 'sent', 'failed', 'skipped')),
  detail text not null default '' check (length(detail) <= 500),
  provider_message_id text check (provider_message_id is null or length(provider_message_id) <= 200),
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.report_deliveries is 'Every scheduled report email: queued, sent, failed or skipped (with why). Written only by the worker functions.';

create index report_deliveries_client on public.report_deliveries (client_id, created_at desc);
create index report_deliveries_schedule on public.report_deliveries (schedule_id, created_at desc);
create index report_deliveries_report on public.report_deliveries (report_id);

create trigger report_deliveries_touch before update on public.report_deliveries
  for each row execute function private.touch_updated_at();

alter table public.report_deliveries enable row level security;

create policy report_deliveries_select on public.report_deliveries for select to authenticated
  using ((select private.is_client_member(client_id)));

revoke insert, update, delete on public.report_deliveries from anon, authenticated;
grant select on public.report_deliveries to authenticated;

-- The worker's scheduler ---------------------------------------------------------------------------

-- Queues every due schedule (up to 50 a call) and moves it to its next date. Returns how many it queued.
create or replace function public.job_queue_due_report_deliveries(p_job_secret text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_schedule public.report_schedules;
  v_report public.reports;
  v_workspace_id uuid;
  v_delivery_id uuid;
  v_queued integer := 0;
begin
  perform private.require_job_secret(p_job_secret);
  for v_schedule in
    select * from public.report_schedules s
    where s.next_send_at <= now() and not s.is_paused and cardinality(s.recipients) > 0
    order by s.next_send_at
    limit 50
    for update skip locked
  loop
    update public.report_schedules set next_send_at = private.next_report_send_at(v_schedule.cadence, now()) where id = v_schedule.id;

    select r.* into v_report from public.reports r
    where r.client_id = v_schedule.client_id and r.snapshot is not null and r.status in ('approved', 'scheduled', 'sent')
    order by r.approved_at desc nulls last
    limit 1;

    if v_report.id is null then
      insert into public.report_deliveries (client_id, schedule_id, recipients, format, status, detail)
      values (v_schedule.client_id, v_schedule.id, v_schedule.recipients, v_schedule.format, 'skipped', 'No approved report to send yet.');
      continue;
    end if;
    if exists (select 1 from public.report_deliveries d where d.schedule_id = v_schedule.id and d.report_id = v_report.id and d.status in ('queued', 'sent')) then
      insert into public.report_deliveries (client_id, schedule_id, report_id, recipients, format, status, detail)
      values (v_schedule.client_id, v_schedule.id, v_report.id, v_schedule.recipients, v_schedule.format, 'skipped', 'No newly approved report since the last delivery.');
      continue;
    end if;

    insert into public.report_deliveries (client_id, schedule_id, report_id, recipients, format)
    values (v_schedule.client_id, v_schedule.id, v_report.id, v_schedule.recipients, v_schedule.format)
    returning id into v_delivery_id;
    select c.workspace_id into v_workspace_id from public.clients c where c.id = v_schedule.client_id;
    perform private.enqueue_job('report_delivery', v_workspace_id, v_schedule.client_id, jsonb_build_object('deliveryId', v_delivery_id), v_delivery_id::text, now(), 4, 0::smallint);
    v_queued := v_queued + 1;
  end loop;
  return v_queued;
end;
$$;

-- What the worker needs to send one delivery, plus a fresh 30-day share link for the email. The
-- link's token is returned once and only its hash is stored, as for every share link.
create or replace function public.job_report_delivery_details(p_job_secret text, p_job_id uuid, p_worker text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_delivery public.report_deliveries;
  v_report public.reports;
  v_client public.clients;
  v_agency text;
  v_token text := encode(extensions.gen_random_bytes(24), 'hex');
begin
  perform private.require_job_secret(p_job_secret);
  select d.* into v_delivery
  from public.background_jobs j
  join public.report_deliveries d on d.id = (j.payload ->> 'deliveryId')::uuid
  where j.id = p_job_id and j.kind = 'report_delivery' and j.status = 'running' and j.worker_id = p_worker;
  if v_delivery.id is null then
    raise exception 'This job is not yours to run.' using errcode = '42501';
  end if;
  if v_delivery.status <> 'queued' then
    return jsonb_build_object('status', v_delivery.status);
  end if;

  select * into v_report from public.reports where id = v_delivery.report_id;
  if v_report.id is null or v_report.snapshot is null then
    update public.report_deliveries set status = 'skipped', detail = 'The report was deleted or unapproved before sending.' where id = v_delivery.id;
    return jsonb_build_object('status', 'skipped');
  end if;
  select * into v_client from public.clients where id = v_delivery.client_id;
  select coalesce(nullif(trim(ws.value ->> 'agencyName'), ''), w.name) into v_agency
  from public.workspaces w
  left join public.workspace_settings ws on ws.workspace_id = w.id and ws.key = 'workspace.branding'
  where w.id = v_client.workspace_id;

  insert into public.report_shares (client_id, report_id, token_hash, token_hint, expires_at)
  values (v_report.client_id, v_report.id, encode(extensions.digest(v_token, 'sha256'), 'hex'), right(v_token, 4), now() + interval '30 days');

  return jsonb_build_object(
    'status', 'queued',
    'deliveryId', v_delivery.id,
    'recipients', to_jsonb(v_delivery.recipients),
    'format', v_delivery.format,
    'reportId', v_report.id,
    'reportTitle', v_report.title,
    'whiteLabel', v_report.white_label,
    'clientName', v_client.name,
    'agencyName', v_agency,
    'shareToken', v_token
  );
end;
$$;

-- Records how a delivery went; a sent delivery also marks the report as sent.
create or replace function public.job_record_report_delivery(p_job_secret text, p_job_id uuid, p_worker text, p_status text, p_detail text default '', p_provider_message_id text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_delivery_id uuid;
  v_report_id uuid;
  v_schedule_id uuid;
begin
  perform private.require_job_secret(p_job_secret);
  if p_status not in ('sent', 'failed', 'skipped') then
    raise exception 'Unknown delivery status.' using errcode = '22023';
  end if;
  select (j.payload ->> 'deliveryId')::uuid into v_delivery_id
  from public.background_jobs j
  where j.id = p_job_id and j.kind = 'report_delivery' and j.status = 'running' and j.worker_id = p_worker;
  if v_delivery_id is null then
    raise exception 'This job is not yours to run.' using errcode = '42501';
  end if;

  update public.report_deliveries
  set status = p_status, detail = left(coalesce(p_detail, ''), 500), provider_message_id = left(p_provider_message_id, 200),
      sent_at = case when p_status = 'sent' then now() else sent_at end
  where id = v_delivery_id and status = 'queued'
  returning report_id, schedule_id into v_report_id, v_schedule_id;

  if p_status = 'sent' then
    update public.reports set status = 'sent', sent_at = now() where id = v_report_id;
    update public.report_schedules set last_sent_at = now() where id = v_schedule_id;
  end if;
end;
$$;

revoke all on function private.next_report_send_at(public.report_cadence, timestamptz) from public;
revoke all on function public.job_queue_due_report_deliveries(text) from public;
revoke all on function public.job_report_delivery_details(text, uuid, text) from public;
revoke all on function public.job_record_report_delivery(text, uuid, text, text, text, text) from public;
grant execute on function public.job_queue_due_report_deliveries(text) to anon, authenticated;
grant execute on function public.job_report_delivery_details(text, uuid, text) to anon, authenticated;
grant execute on function public.job_record_report_delivery(text, uuid, text, text, text, text) to anon, authenticated;
