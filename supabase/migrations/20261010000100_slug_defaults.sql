-- Slugs are always assigned by the insert triggers; the empty default only tells clients
-- (and the generated types) that callers don't provide one.
alter table public.clients alter column slug set default '';
alter table public.content_items alter column slug set default '';
