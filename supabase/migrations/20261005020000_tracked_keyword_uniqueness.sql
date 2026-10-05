-- Keywords are stored lower-cased, so uniqueness can be a plain constraint that bulk inserts can
-- target with ON CONFLICT (adding a pasted list skips keywords already tracked).
update public.tracked_keywords set keyword = lower(trim(keyword)) where keyword <> lower(trim(keyword));

alter table public.tracked_keywords
  add constraint tracked_keywords_keyword_normalized check (keyword = lower(trim(keyword)));

drop index if exists public.tracked_keywords_unique_idx;
alter table public.tracked_keywords
  add constraint tracked_keywords_unique unique (client_id, keyword, location, device);
