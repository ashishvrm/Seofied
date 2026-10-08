-- The AI-written summary comes with a short plan for the next period, shown under it.
alter table public.reports add column if not exists next_steps text[] not null default '{}';
