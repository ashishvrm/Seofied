-- Alerts can be snoozed: hidden from the open list until the given time, then shown again.
alter table public.alerts add column if not exists snoozed_until timestamptz;
