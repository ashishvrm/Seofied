-- Each content piece carries its own brief: the outline to follow, the questions people ask AI
-- assistants about the topic, and the length to aim for.
alter table public.content_items
  add column if not exists brief_outline text[] not null default '{}',
  add column if not exists brief_questions text[] not null default '{}',
  add column if not exists target_word_count int not null default 1800 check (target_word_count between 200 and 10000);
