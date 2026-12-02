-- 0005: enforce "max 3 open requests per person" inside the database.
--
-- The app already checks this in the Server Action, but a direct API call skipped the check
-- (found in QA: a 4th open request was accepted). A trigger closes that gap.

create or replace function public.enforce_open_request_limit()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_open integer;
begin
  select count(*) into v_open
  from public.blood_requests
  where requester_id = new.requester_id and status = 'open';

  if v_open >= 3 then
    raise exception 'too_many_open_requests';
  end if;
  return new;
end $$;

drop trigger if exists trg_open_request_limit on public.blood_requests;
create trigger trg_open_request_limit
  before insert on public.blood_requests
  for each row execute function public.enforce_open_request_limit();

-- Only the trigger itself runs it.
revoke execute on function public.enforce_open_request_limit() from public, anon, authenticated;
