-- Site audits at scale: JavaScript rendering (on the worker service), up to 50,000 pages, and a
-- daily schedule. Settings snapshots on audits pick up render_javascript automatically.

alter table public.site_audit_settings add column render_javascript boolean not null default false;

alter table public.site_audit_settings drop constraint if exists site_audit_settings_max_pages_check;
alter table public.site_audit_settings add constraint site_audit_settings_max_pages_check check (max_pages between 10 and 50000);

alter table public.site_audit_settings drop constraint if exists site_audit_settings_schedule_check;
alter table public.site_audit_settings add constraint site_audit_settings_schedule_check check (schedule in ('manual', 'daily', 'weekly', 'monthly'));

create or replace function private.open_site_audit(p_client_id uuid, p_trigger text, p_started_by uuid)
returns table (audit_id uuid, worker_token text, settings jsonb)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_settings public.site_audit_settings;
  v_token text := encode(extensions.gen_random_bytes(32), 'hex');
  v_audit_id uuid;
begin
  select * into v_settings from public.site_audit_settings s where s.client_id = p_client_id;
  if v_settings.client_id is null then
    raise exception 'Set up the site audit first.' using errcode = 'P0002';
  end if;
  perform private.close_stalled_site_audits(p_client_id);
  if exists (select 1 from public.site_audits a where a.client_id = p_client_id and a.status = 'running') then
    raise exception 'An audit is already running for this client.' using errcode = '55P03';
  end if;

  insert into public.site_audits (client_id, trigger, started_by, settings, worker_token_hash, worker_token_expires_at, progress_message)
  values (
    p_client_id, p_trigger, p_started_by,
    to_jsonb(v_settings) - 'created_at' - 'updated_at' - 'next_run_at',
    encode(extensions.digest(v_token, 'sha256'), 'hex'), now() + interval '2 hours', 'Starting the crawl…'
  )
  returning id into v_audit_id;

  if v_settings.schedule <> 'manual' then
    update public.site_audit_settings s
    set next_run_at = case v_settings.schedule
      when 'daily' then now() + interval '1 day'
      when 'weekly' then now() + interval '7 days'
      else now() + interval '1 month'
    end
    where s.client_id = p_client_id;
  end if;

  return query select v_audit_id, v_token, to_jsonb(v_settings) - 'created_at' - 'updated_at' - 'next_run_at';
end;
$$;

create or replace function private.schedule_next_site_audit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' or new.schedule is distinct from old.schedule then
    new.next_run_at := case new.schedule
      when 'daily' then now() + interval '1 day'
      when 'weekly' then now() + interval '7 days'
      when 'monthly' then now() + interval '1 month'
      else null
    end;
  end if;
  return new;
end;
$$;
