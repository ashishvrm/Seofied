-- The due date becomes optional (it moves last, with a null default), so callers can leave it out.
drop function if exists public.create_citation_campaign(uuid, text, uuid, public.citation_campaign_type, public.campaign_status, text, date, text[]);

create or replace function public.create_citation_campaign(
  p_client_id uuid,
  p_name text,
  p_location_id uuid,
  p_campaign_type public.citation_campaign_type,
  p_status public.campaign_status,
  p_owner_initials text,
  p_directory_keys text[],
  p_due_date date default null
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_campaign_id uuid;
  v_location_name text;
  v_next_position int;
begin
  if coalesce(array_length(p_directory_keys, 1), 0) = 0 then
    raise exception 'Pick at least one directory' using errcode = '22023';
  end if;
  if p_status = 'complete' then
    raise exception 'A new campaign starts as a draft or in progress' using errcode = '22023';
  end if;

  select name into v_location_name from public.business_locations where id = p_location_id and client_id = p_client_id;
  if v_location_name is null then
    raise exception 'Location not found' using errcode = 'P0002';
  end if;

  select coalesce(max(position) + 1, 0) into v_next_position from public.citation_campaigns where client_id = p_client_id;

  insert into public.citation_campaigns (client_id, name, location_id, location_name, campaign_type, status, owner_initials, due_date, position)
  values (p_client_id, trim(p_name), p_location_id, v_location_name, p_campaign_type, p_status, upper(trim(p_owner_initials)), p_due_date, v_next_position)
  returning id into v_campaign_id;

  insert into public.citation_campaign_directories (client_id, campaign_id, directory_key, status)
  select p_client_id, v_campaign_id, directory_key, 'draft'
  from unnest(p_directory_keys) as directory_key
  group by directory_key;

  return v_campaign_id;
end;
$$;

revoke all on function public.create_citation_campaign(uuid, text, uuid, public.citation_campaign_type, public.campaign_status, text, text[], date) from public, anon;
grant execute on function public.create_citation_campaign(uuid, text, uuid, public.citation_campaign_type, public.campaign_status, text, text[], date) to authenticated;
