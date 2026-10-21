-- Row level security filters review links by client; index the foreign key it uses.
create index if not exists social_review_links_client on public.social_review_links (client_id);
