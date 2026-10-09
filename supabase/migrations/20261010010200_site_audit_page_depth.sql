-- Depth is the shortest number of clicks from the start page. Pages only found in the sitemap
-- aren't reachable through links, so they have no depth (the worker sends null).
alter table public.site_audit_pages alter column depth drop not null;
