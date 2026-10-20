-- Billing: seat limits on invitations, and Stripe events applied once, in order, by the job secret.
begin;
create extension if not exists pgtap with schema extensions;
select plan(16);

delete from private.job_secrets where name = 'cron';
insert into private.job_secrets (name, secret_hash) values ('cron', encode(extensions.digest('test-secret', 'sha256'), 'hex'));

insert into public.workspaces (id, name, plan) values ('b1000000-0000-4000-8000-000000000000', 'Small agency', 'starter');
insert into auth.users (id, email, aud, role) values ('b1000000-0000-4000-8000-0000000000f1', 'billing-admin@test.local', 'authenticated', 'authenticated');
insert into public.workspace_members (workspace_id, user_id, role) values ('b1000000-0000-4000-8000-000000000000', 'b1000000-0000-4000-8000-0000000000f1', 'admin');
insert into public.team_members (workspace_id, user_id, email, full_name, role, status) values
  ('b1000000-0000-4000-8000-000000000000', 'b1000000-0000-4000-8000-0000000000f1', 'billing-admin@test.local', 'Admin', 'admin', 'active'),
  ('b1000000-0000-4000-8000-000000000000', null, 'two@test.local', 'Two', 'analyst', 'invited'),
  ('b1000000-0000-4000-8000-000000000000', null, 'three@test.local', 'Three', 'strategist', 'active');

select is(row(private.seats_used('b1000000-0000-4000-8000-000000000000'), private.seat_limit('b1000000-0000-4000-8000-000000000000'))::text, '(3,3)', 'Starter has three seats, all used');
select throws_ok(
  $$insert into public.team_members (workspace_id, email, full_name, role) values ('b1000000-0000-4000-8000-000000000000', 'four@test.local', 'Four', 'analyst')$$,
  '23514', null, 'a fourth seat is refused'
);
select lives_ok(
  $$insert into public.team_members (workspace_id, email, full_name, role) values ('b1000000-0000-4000-8000-000000000000', 'client@test.local', 'Client', 'client_viewer')$$,
  'client viewers are free'
);
select throws_ok(
  $$update public.team_members set role = 'analyst' where email = 'client@test.local'$$,
  '23514', null, 'and promoting one needs a free seat'
);
update public.team_members set status = 'suspended' where email = 'three@test.local';
update public.team_members set role = 'strategist' where email = 'client@test.local';
select throws_ok($$update public.team_members set status = 'active' where email = 'three@test.local'$$, '23514', null, 'suspending frees a seat for someone else; reactivating then needs one');
select lives_ok($$update public.team_members set full_name = 'Two Renamed' where email = 'two@test.local'$$, 'other edits are never blocked');

-- Stripe: Growth with two extra seats.
set local role anon;
select throws_ok(
  $$select public.job_apply_subscription_event('wrong', 'evt_1', 'customer.subscription.created', now(), 'b1000000-0000-4000-8000-000000000000', 'cus_A', 'sub_A', 'active', 'growth', 2, now() + interval '30 days', false)$$,
  '42501', null, 'events need the job secret'
);
select is(
  public.job_apply_subscription_event('test-secret', 'evt_1', 'customer.subscription.created', '2026-10-20 10:00+00', 'b1000000-0000-4000-8000-000000000000', 'cus_A', 'sub_A', 'active', 'growth', 2, now() + interval '30 days', false),
  true, 'an active subscription is applied'
);
select is(
  public.job_apply_subscription_event('test-secret', 'evt_1', 'customer.subscription.created', '2026-10-20 10:00+00', 'b1000000-0000-4000-8000-000000000000', 'cus_A', 'sub_A', 'active', 'growth', 2, now() + interval '30 days', false),
  false, 'a retried event is ignored'
);
select is(
  public.job_apply_subscription_event('test-secret', 'evt_0', 'customer.subscription.updated', '2026-10-20 09:00+00', 'b1000000-0000-4000-8000-000000000000', 'cus_A', 'sub_A', 'canceled', 'growth', 0, null, false),
  false, 'an older event arriving late doesn’t undo a newer one'
);
select throws_ok(
  $$select public.job_apply_subscription_event('test-secret', 'evt_x', 'customer.subscription.updated', now(), 'b1000000-0000-4000-8000-000000000000', 'cus_OTHER', 'sub_B', 'active', 'growth', 0, null, false)$$,
  '22023', null, 'a workspace can’t switch to another Stripe customer'
);
reset role;
select is((select plan from public.workspaces where id = 'b1000000-0000-4000-8000-000000000000'), 'growth', 'the workspace moves to Growth');
select is(private.seat_limit('b1000000-0000-4000-8000-000000000000'), 12, 'with 10 + 2 seats');

set local role anon;
select public.job_apply_subscription_event('test-secret', 'evt_2', 'customer.subscription.deleted', '2026-10-21 10:00+00', 'b1000000-0000-4000-8000-000000000000', 'cus_A', 'sub_A', 'canceled', 'growth', 2, null, false);
reset role;
select is((select plan from public.workspaces where id = 'b1000000-0000-4000-8000-000000000000'), 'starter', 'cancelling returns the workspace to Starter');

select set_config('request.jwt.claims', json_build_object('sub', 'b1000000-0000-4000-8000-0000000000f1', 'role', 'authenticated')::text, true);
set local role authenticated;
select is((select status from public.workspace_subscriptions where workspace_id = 'b1000000-0000-4000-8000-000000000000'), 'canceled', 'admins can read the subscription');
select is((select seat_limit from public.workspace_seat_usage('b1000000-0000-4000-8000-000000000000')), 3, 'and members see the seat usage');
reset role;

select * from finish();
rollback;
