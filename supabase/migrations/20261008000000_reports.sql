-- Reports: a typed writing style and comparison instead of a free-text template, an explicit
-- custom date range, white-labelling, and approval. Approving freezes a snapshot of the report's
-- data; share links show that snapshot to people outside the workspace. Share tokens and
-- passwords are stored only as hashes and read through one security definer function.

alter type public.report_status add value if not exists 'approved' before 'scheduled';

create type public.report_writing_style as enum ('concise', 'detailed', 'executive');
create type public.report_comparison as enum ('previous_period', 'none');

alter table public.reports
  add column writing_style public.report_writing_style not null default 'executive',
  add column comparison public.report_comparison not null default 'previous_period',
  add column period_start date,
  add column period_end date,
  add column white_label boolean not null default true,
  add column snapshot jsonb,
  add column approved_at timestamptz,
  add column approved_by uuid references auth.users (id) on delete set null;

update public.reports set writing_style = case template when 'Detailed' then 'detailed'::public.report_writing_style when 'Executive' then 'executive'::public.report_writing_style else 'concise'::public.report_writing_style end;
update public.reports set period_start = (coalesce(sent_at, now()) - interval '30 days')::date, period_end = coalesce(sent_at, now())::date where period = 'custom';
alter table public.reports drop column template;
alter table public.reports add constraint reports_custom_period_check check (
  period <> 'custom' or (period_start is not null and period_end is not null and period_start <= period_end)
);
create index reports_approved_by_idx on public.reports (approved_by);

create table public.report_shares (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  report_id uuid not null references public.reports (id) on delete cascade,
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  token_hint text not null check (length(token_hint) between 4 and 8),
  password_hash text,
  expires_at timestamptz,
  revoked_at timestamptz,
  view_count int not null default 0 check (view_count >= 0),
  last_viewed_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index report_shares_report_idx on public.report_shares (report_id);
create index report_shares_client_idx on public.report_shares (client_id);
create index report_shares_created_by_idx on public.report_shares (created_by);

alter table public.report_shares enable row level security;
create trigger touch_updated_at before update on public.report_shares for each row execute function private.touch_updated_at();
create policy report_shares_select on public.report_shares for select to authenticated using ((select private.is_client_member(client_id)));
create policy report_shares_insert on public.report_shares for insert to authenticated with check ((select private.can_edit_client(client_id)));
create policy report_shares_update on public.report_shares for update to authenticated
  using ((select private.can_edit_client(client_id))) with check ((select private.can_edit_client(client_id)));
create policy report_shares_delete on public.report_shares for delete to authenticated using ((select private.can_edit_client(client_id)));
revoke all on public.report_shares from anon;
grant select, insert, update, delete on public.report_shares to authenticated;

-- The share's report must belong to the same client.
create or replace function private.check_report_share_client()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.reports r where r.id = new.report_id and r.client_id = new.client_id) then
    raise exception 'Report % does not belong to client %', new.report_id, new.client_id;
  end if;
  return new;
end;
$$;
revoke all on function private.check_report_share_client() from public;
create trigger check_report_share_client before insert or update of report_id, client_id on public.report_shares
  for each row execute function private.check_report_share_client();

-- Creates a share link for an approved report. The caller generates the token and sends only its
-- SHA-256 hash; an optional password is hashed here with bcrypt. Runs as the caller (RLS applies).
create or replace function public.create_report_share(p_report_id uuid, p_token_hash text, p_token_hint text, p_password text default null, p_expires_at timestamptz default null)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_report public.reports;
  v_share_id uuid;
begin
  select * into v_report from public.reports where id = p_report_id;
  if v_report.id is null then
    raise exception 'Report not found' using errcode = 'P0002';
  end if;
  if v_report.snapshot is null then
    raise exception 'Approve the report before sharing it' using errcode = '22023';
  end if;
  if p_password is not null and length(p_password) < 8 then
    raise exception 'Share passwords need at least 8 characters' using errcode = '22023';
  end if;
  insert into public.report_shares (client_id, report_id, token_hash, token_hint, password_hash, expires_at, created_by)
  values (
    v_report.client_id, v_report.id, p_token_hash, p_token_hint,
    case when p_password is null then null else extensions.crypt(p_password, extensions.gen_salt('bf')) end,
    p_expires_at, (select auth.uid())
  )
  returning id into v_share_id;
  return v_share_id;
end;
$$;
revoke all on function public.create_report_share(uuid, text, text, text, timestamptz) from public, anon;
grant execute on function public.create_report_share(uuid, text, text, text, timestamptz) to authenticated;

-- Public read of a shared report: the only way anyone outside the workspace sees report data.
-- Returns the frozen snapshot for a valid, unexpired, unrevoked token (and correct password).
create or replace function public.shared_report(p_token text, p_password text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_share public.report_shares;
  v_report public.reports;
  v_client_name text;
  v_workspace_name text;
begin
  select * into v_share from public.report_shares
   where token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex');
  if v_share.id is null or v_share.revoked_at is not null or (v_share.expires_at is not null and v_share.expires_at < now()) then
    return jsonb_build_object('status', 'unavailable');
  end if;
  if v_share.password_hash is not null then
    if p_password is null then
      return jsonb_build_object('status', 'password_required');
    end if;
    if extensions.crypt(p_password, v_share.password_hash) <> v_share.password_hash then
      return jsonb_build_object('status', 'wrong_password');
    end if;
  end if;

  select * into v_report from public.reports where id = v_share.report_id;
  select c.name, w.name into v_client_name, v_workspace_name
    from public.clients c join public.workspaces w on w.id = c.workspace_id where c.id = v_report.client_id;

  update public.report_shares set view_count = view_count + 1, last_viewed_at = now() where id = v_share.id;

  return jsonb_build_object(
    'status', 'ok',
    'title', v_report.title,
    'clientName', v_client_name,
    'preparedBy', case when v_report.white_label then null else v_workspace_name end,
    'approvedAt', v_report.approved_at,
    'snapshot', v_report.snapshot
  );
end;
$$;
revoke all on function public.shared_report(text, text) from public;
grant execute on function public.shared_report(text, text) to anon, authenticated;
