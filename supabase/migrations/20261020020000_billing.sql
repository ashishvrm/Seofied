-- Billing with Stripe: one subscription per workspace (a plan plus optional extra seats), kept in
-- step by Stripe's signed webhooks through a secret-gated function. The workspace's plan follows
-- its subscription; seats are enforced by the database when someone is invited.
--
-- Seats: everyone on the team who isn't suspended, pending invitations included — except client
-- viewers, who are free (agencies share reports with their clients).

create table public.workspace_subscriptions (
  workspace_id uuid primary key references public.workspaces (id) on delete cascade,
  stripe_customer_id text not null check (stripe_customer_id ~ '^cus_[A-Za-z0-9]+$'),
  stripe_subscription_id text check (stripe_subscription_id is null or stripe_subscription_id ~ '^sub_[A-Za-z0-9]+$'),
  status text not null default 'incomplete'
    check (status in ('incomplete', 'incomplete_expired', 'trialing', 'active', 'past_due', 'canceled', 'unpaid', 'paused')),
  plan text not null default 'starter' check (plan in ('starter', 'growth', 'enterprise')),
  extra_seats integer not null default 0 check (extra_seats between 0 and 500),
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  last_event_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index workspace_subscriptions_customer on public.workspace_subscriptions (stripe_customer_id);

create trigger workspace_subscriptions_touch before update on public.workspace_subscriptions
  for each row execute function private.touch_updated_at();

alter table public.workspace_subscriptions enable row level security;
create policy workspace_subscriptions_select on public.workspace_subscriptions for select to authenticated
  using ((select private.is_workspace_admin(workspace_id)));
revoke insert, update, delete on public.workspace_subscriptions from anon, authenticated;
grant select on public.workspace_subscriptions to authenticated;

-- Stripe retries webhooks and may deliver them out of order: each event is applied once, and an
-- older event never overwrites a newer one.
create table private.billing_events (
  stripe_event_id text primary key check (stripe_event_id ~ '^evt_[A-Za-z0-9]+$'),
  workspace_id uuid,
  event_type text not null,
  received_at timestamptz not null default now()
);

-- Seats --------------------------------------------------------------------------------------------

create or replace function private.seat_limit(p_workspace_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select case w.plan when 'starter' then 3 when 'growth' then 10 else null end
         + coalesce((select s.extra_seats from public.workspace_subscriptions s
                     where s.workspace_id = w.id and s.status in ('active', 'trialing', 'past_due')), 0)
  from public.workspaces w
  where w.id = p_workspace_id;
$$;

create or replace function private.seats_used(p_workspace_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer from public.team_members m
  where m.workspace_id = p_workspace_id and m.status <> 'suspended' and m.role <> 'client_viewer';
$$;

-- Adding someone who takes a seat (or giving a free viewer an editing role, or reactivating them)
-- must fit the plan.
create or replace function private.enforce_seat_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_limit integer;
  v_takes_seat boolean := new.status <> 'suspended' and new.role <> 'client_viewer';
  v_took_seat boolean := tg_op = 'UPDATE' and old.status <> 'suspended' and old.role <> 'client_viewer';
begin
  if not v_takes_seat or v_took_seat then
    return new;
  end if;
  v_limit := private.seat_limit(new.workspace_id);
  if v_limit is not null and private.seats_used(new.workspace_id) >= v_limit then
    raise exception 'Your plan includes % seats and they’re all in use. Add seats in Settings → Plan, or invite them as a client viewer (free).', v_limit
      using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger team_members_seat_limit before insert or update of role, status on public.team_members
  for each row execute function private.enforce_seat_limit();

-- What an admin's Plan tab shows: seats used and available.
create or replace function public.workspace_seat_usage(p_workspace_id uuid)
returns table (seats_used integer, seat_limit integer)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_workspace_member(p_workspace_id) then
    raise exception 'Not a member of this workspace.' using errcode = '42501';
  end if;
  return query select private.seats_used(p_workspace_id), private.seat_limit(p_workspace_id);
end;
$$;

-- The webhook (holding the job secret) -------------------------------------------------------------

-- Records a subscription's state from a Stripe event. Returns false when the event was already
-- applied or is older than what's stored.
create or replace function public.job_apply_subscription_event(
  p_job_secret text,
  p_event_id text,
  p_event_type text,
  p_event_created timestamptz,
  p_workspace_id uuid,
  p_customer_id text,
  p_subscription_id text,
  p_status text,
  p_plan text,
  p_extra_seats integer,
  p_current_period_end timestamptz default null,
  p_cancel_at_period_end boolean default false
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_existing public.workspace_subscriptions;
  v_effective_plan text;
begin
  perform private.require_job_secret(p_job_secret);
  if not exists (select 1 from public.workspaces w where w.id = p_workspace_id) then
    raise exception 'Unknown workspace.' using errcode = '22023';
  end if;
  insert into private.billing_events (stripe_event_id, workspace_id, event_type) values (p_event_id, p_workspace_id, p_event_type)
  on conflict (stripe_event_id) do nothing;
  if not found then
    return false;
  end if;

  select * into v_existing from public.workspace_subscriptions s where s.workspace_id = p_workspace_id for update;
  if v_existing.workspace_id is not null and v_existing.last_event_at is not null and p_event_created < v_existing.last_event_at then
    return false;
  end if;
  if v_existing.workspace_id is not null and v_existing.stripe_customer_id <> p_customer_id then
    raise exception 'This workspace is billed to another Stripe customer.' using errcode = '22023';
  end if;

  insert into public.workspace_subscriptions as s (
    workspace_id, stripe_customer_id, stripe_subscription_id, status, plan, extra_seats, current_period_end, cancel_at_period_end, last_event_at
  )
  values (
    p_workspace_id, p_customer_id, p_subscription_id, p_status, p_plan, greatest(coalesce(p_extra_seats, 0), 0),
    p_current_period_end, coalesce(p_cancel_at_period_end, false), p_event_created
  )
  on conflict (workspace_id) do update set
    stripe_subscription_id = excluded.stripe_subscription_id,
    status = excluded.status,
    plan = excluded.plan,
    extra_seats = excluded.extra_seats,
    current_period_end = excluded.current_period_end,
    cancel_at_period_end = excluded.cancel_at_period_end,
    last_event_at = excluded.last_event_at;

  -- Paying (or still within grace) keeps the plan; anything else falls back to Starter. Enterprise
  -- is arranged with sales, so a workspace on it isn't changed by self-serve billing.
  v_effective_plan := case when p_status in ('active', 'trialing', 'past_due') then p_plan else 'starter' end;
  update public.workspaces set plan = v_effective_plan where id = p_workspace_id and plan <> 'enterprise';
  return true;
end;
$$;

revoke all on function private.seat_limit(uuid) from public;
revoke all on function private.seats_used(uuid) from public;
revoke all on function private.enforce_seat_limit() from public;
revoke all on function public.workspace_seat_usage(uuid) from public, anon;
grant execute on function public.workspace_seat_usage(uuid) to authenticated;
revoke all on function public.job_apply_subscription_event(text, text, text, timestamptz, uuid, text, text, text, text, integer, timestamptz, boolean) from public;
grant execute on function public.job_apply_subscription_event(text, text, text, timestamptz, uuid, text, text, text, text, integer, timestamptz, boolean) to anon, authenticated;
