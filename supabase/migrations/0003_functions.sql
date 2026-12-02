-- ===== updated_at =====
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

create trigger trg_profiles_updated   before update on public.profiles          for each row execute function public.set_updated_at();
create trigger trg_private_updated    before update on public.profile_private   for each row execute function public.set_updated_at();
create trigger trg_requests_updated   before update on public.blood_requests    for each row execute function public.set_updated_at();
create trigger trg_responses_updated  before update on public.request_responses for each row execute function public.set_updated_at();

-- ===== create profile rows on sign-up =====
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'full_name',
                                new.raw_user_meta_data->>'name', ''), 80));
  insert into public.profile_private (id) values (new.id);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- ===== blood helpers =====
-- Minimum days between whole-blood donations. Conservative default; keep in sync
-- with DONATION_GAP_DAYS in src/lib/blood.ts.
create or replace function public.donation_gap_days()
returns integer language sql immutable set search_path = '' as $$ select 120 $$;

create or replace function public.is_eligible(p_last date)
returns boolean language sql stable set search_path = '' as $$
  select p_last is null or p_last <= current_date - public.donation_gap_days()
$$;

-- Which donor groups can give red cells to this recipient group.
create or replace function public.compatible_donor_groups(p_recipient public.blood_group)
returns public.blood_group[] language sql immutable set search_path = '' as $$
  select case p_recipient
    when 'O-'  then array['O-']
    when 'O+'  then array['O-','O+']
    when 'A-'  then array['O-','A-']
    when 'A+'  then array['O-','O+','A-','A+']
    when 'B-'  then array['O-','B-']
    when 'B+'  then array['O-','O+','B-','B+']
    when 'AB-' then array['O-','A-','B-','AB-']
    when 'AB+' then array['O-','O+','A-','A+','B-','B+','AB-','AB+']
  end::public.blood_group[]
$$;

-- ===== notify donors when a request is created =====
create or replace function public.notify_on_new_request()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_data jsonb := jsonb_build_object(
  'blood_group', new.blood_group, 'hospital', new.hospital_name,
  'district', new.district, 'urgency', new.urgency);
begin
  if new.target_donor_id is not null then
    insert into public.notifications (user_id, type, request_id, actor_id, data)
    values (new.target_donor_id, 'direct_request', new.id, new.requester_id, v_data);
  else
    insert into public.notifications (user_id, type, request_id, actor_id, data)
    select p.id, 'new_request_nearby', new.id, new.requester_id, v_data
    from public.profiles p
    where p.id <> new.requester_id
      and p.is_available
      and p.district = new.district
      and p.blood_group = any (public.compatible_donor_groups(new.blood_group))
      and public.is_eligible(p.last_donated_at)
    order by (p.blood_group = new.blood_group) desc, p.rating_avg desc
    limit 200;
  end if;
  return new;
end $$;

create trigger trg_notify_new_request
  after insert on public.blood_requests for each row execute function public.notify_on_new_request();

-- ===== notify accepted donors when a request is cancelled =====
create or replace function public.notify_on_request_cancel()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'cancelled' and old.status <> 'cancelled' then
    insert into public.notifications (user_id, type, request_id, actor_id)
    select r.donor_id, 'request_cancelled', new.id, new.requester_id
    from public.request_responses r
    where r.request_id = new.id and r.status = 'accepted';
  end if;
  return new;
end $$;

create trigger trg_notify_request_cancel
  after update of status on public.blood_requests
  for each row execute function public.notify_on_request_cancel();

-- ===== RPC: donor accepts a request =====
create or replace function public.accept_request(p_request_id uuid, p_message text default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_uid   uuid := auth.uid();
  v_req   public.blood_requests;
  v_donor public.profiles;
  v_id    uuid;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;

  select * into v_req from public.blood_requests where id = p_request_id for update;
  if not found then raise exception 'request_not_found'; end if;
  if v_req.status <> 'open' or v_req.needed_by < now() - interval '12 hours' then
    raise exception 'request_not_open'; end if;
  if v_req.requester_id = v_uid then raise exception 'cannot_accept_own_request'; end if;
  if v_req.target_donor_id is not null and v_req.target_donor_id <> v_uid then
    raise exception 'not_target_donor'; end if;

  select * into v_donor from public.profiles where id = v_uid;
  if v_donor.blood_group is null
     or not (v_donor.blood_group = any (public.compatible_donor_groups(v_req.blood_group))) then
    raise exception 'blood_group_not_compatible'; end if;
  if not public.is_eligible(v_donor.last_donated_at) then raise exception 'not_eligible_yet'; end if;
  if (select pp.phone from public.profile_private pp where pp.id = v_uid) is null then
    raise exception 'phone_required'; end if;

  insert into public.request_responses (request_id, donor_id, status, message)
  values (p_request_id, v_uid, 'accepted', left(p_message, 300))
  on conflict (request_id, donor_id) do update
    set status = 'accepted', message = excluded.message
    where public.request_responses.status = 'withdrawn'
  returning id into v_id;
  if v_id is null then raise exception 'already_responded'; end if;

  update public.blood_requests set accepted_count = accepted_count + 1 where id = p_request_id;
  insert into public.notifications (user_id, type, request_id, actor_id)
  values (v_req.requester_id, 'request_accepted', p_request_id, v_uid);
  return v_id;
end $$;

-- ===== RPC: donor withdraws =====
create or replace function public.withdraw_response(p_response_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_r public.request_responses; v_requester uuid;
begin
  select * into v_r from public.request_responses where id = p_response_id for update;
  if not found or v_r.donor_id <> v_uid then raise exception 'not_allowed'; end if;
  if v_r.status <> 'accepted' then raise exception 'invalid_status'; end if;
  update public.request_responses set status = 'withdrawn' where id = p_response_id;
  update public.blood_requests set accepted_count = greatest(accepted_count - 1, 0)
    where id = v_r.request_id returning requester_id into v_requester;
  insert into public.notifications (user_id, type, request_id, actor_id)
  values (v_requester, 'response_withdrawn', v_r.request_id, v_uid);
end $$;

-- ===== RPC: requester declines a donor (e.g. already have enough) =====
create or replace function public.decline_response(p_response_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_r public.request_responses;
begin
  select r.* into v_r from public.request_responses r
    join public.blood_requests q on q.id = r.request_id
    where r.id = p_response_id and q.requester_id = v_uid for update of r;
  if not found then raise exception 'not_allowed'; end if;
  if v_r.status <> 'accepted' then raise exception 'invalid_status'; end if;
  update public.request_responses set status = 'declined' where id = p_response_id;
  update public.blood_requests set accepted_count = greatest(accepted_count - 1, 0) where id = v_r.request_id;
  insert into public.notifications (user_id, type, request_id, actor_id)
  values (v_r.donor_id, 'response_declined', v_r.request_id, v_uid);
end $$;

-- ===== RPC: requester confirms the donor donated =====
create or replace function public.mark_donated(p_response_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_r public.request_responses; v_req public.blood_requests;
begin
  select r.* into v_r from public.request_responses r
    join public.blood_requests q on q.id = r.request_id
    where r.id = p_response_id and q.requester_id = v_uid for update of r;
  if not found then raise exception 'not_allowed'; end if;
  if v_r.status <> 'accepted' then raise exception 'invalid_status'; end if;

  update public.request_responses
    set status = 'donated', donated_at = current_date where id = p_response_id;

  update public.blood_requests
    set units_fulfilled = units_fulfilled + 1,
        status = case when units_fulfilled + 1 >= units_needed then 'fulfilled'::public.request_status
                      else status end
    where id = v_r.request_id
    returning * into v_req;

  update public.profiles
    set last_donated_at = greatest(coalesce(last_donated_at, '1900-01-01'::date), current_date),
        donation_count  = donation_count + 1
    where id = v_r.donor_id;

  insert into public.notifications (user_id, type, request_id, actor_id)
  values (v_r.donor_id, 'marked_donated', v_r.request_id, v_uid);

  if v_req.status = 'fulfilled' then
    insert into public.notifications (user_id, type, request_id, actor_id)
    select r.donor_id, 'request_fulfilled', v_req.id, v_uid
    from public.request_responses r
    where r.request_id = v_req.id and r.status = 'accepted';
  end if;
end $$;

-- ===== RPC: requester marks a donor as no-show =====
create or replace function public.mark_no_show(p_response_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_r public.request_responses;
begin
  select r.* into v_r from public.request_responses r
    join public.blood_requests q on q.id = r.request_id
    where r.id = p_response_id and q.requester_id = v_uid for update of r;
  if not found then raise exception 'not_allowed'; end if;
  if v_r.status <> 'accepted' then raise exception 'invalid_status'; end if;
  update public.request_responses set status = 'no_show' where id = p_response_id;
  update public.blood_requests set accepted_count = greatest(accepted_count - 1, 0) where id = v_r.request_id;
end $$;

-- ===== RPC: contacts for a request (the ONLY way to see phones) =====
create or replace function public.get_request_contacts(p_request_id uuid)
returns table (contact_role text, user_id uuid, full_name text, phone text, alt_phone text)
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
declare v_uid uuid := auth.uid(); v_req public.blood_requests;
begin
  if v_uid is null then return; end if;
  select * into v_req from public.blood_requests where id = p_request_id;
  if not found then return; end if;

  if v_req.requester_id = v_uid then
    -- requester sees phones of donors who accepted / donated
    return query
      select 'donor'::text, p.id, p.full_name, pp.phone, null::text
      from public.request_responses r
      join public.profiles p        on p.id = r.donor_id
      join public.profile_private pp on pp.id = r.donor_id
      where r.request_id = p_request_id and r.status in ('accepted','donated');
  elsif exists (select 1 from public.request_responses r
                where r.request_id = p_request_id and r.donor_id = v_uid
                  and r.status in ('accepted','donated')) then
    -- donor who accepted sees the requester's contact
    return query
      select 'requester'::text, p.id, p.full_name, c.phone, c.alt_phone
      from public.request_contacts c
      join public.profiles p on p.id = v_req.requester_id
      where c.request_id = p_request_id;
  end if;
end $$;

-- ===== RPC: rate the other person after a donation =====
create or replace function public.rate_participant(p_response_id uuid, p_stars integer, p_comment text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_donor uuid; v_requester uuid; v_status public.response_status; v_ratee uuid;
begin
  select r.donor_id, q.requester_id, r.status into v_donor, v_requester, v_status
  from public.request_responses r join public.blood_requests q on q.id = r.request_id
  where r.id = p_response_id;
  if not found then raise exception 'not_found'; end if;
  if v_status <> 'donated' then raise exception 'not_donated_yet'; end if;

  if v_uid = v_requester then v_ratee := v_donor;
  elsif v_uid = v_donor then v_ratee := v_requester;
  else raise exception 'not_participant'; end if;

  begin
    insert into public.ratings (response_id, rater_id, ratee_id, stars, comment)
    values (p_response_id, v_uid, v_ratee, p_stars, nullif(left(p_comment, 500), ''));
  exception when unique_violation then raise exception 'already_rated';
  end;

  insert into public.notifications (user_id, type, actor_id, data)
  values (v_ratee, 'new_rating', v_uid, jsonb_build_object('stars', p_stars));
end $$;

-- keep profile rating average up to date
create or replace function public.update_rating_stats()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles
    set rating_avg   = round(((rating_avg * rating_count) + new.stars) / (rating_count + 1)::numeric, 2),
        rating_count = rating_count + 1
    where id = new.ratee_id;
  return new;
end $$;

create trigger trg_rating_stats
  after insert on public.ratings for each row execute function public.update_rating_stats();

-- ===== Expire old requests (called daily by the GitHub Action keep-alive) =====
create or replace function public.expire_old_requests()
returns integer language plpgsql security definer set search_path = '' as $$
declare v_count integer;
begin
  update public.blood_requests set status = 'expired'
    where status = 'open' and needed_by < now() - interval '12 hours';
  get diagnostics v_count = row_count;
  return v_count;
end $$;

-- Lock down function execution
revoke execute on function public.handle_new_user()        from public, anon, authenticated;
revoke execute on function public.notify_on_new_request()  from public, anon, authenticated;
revoke execute on function public.notify_on_request_cancel() from public, anon, authenticated;
revoke execute on function public.update_rating_stats()    from public, anon, authenticated;
revoke execute on function public.accept_request(uuid, text)        from public, anon;
revoke execute on function public.withdraw_response(uuid)           from public, anon;
revoke execute on function public.decline_response(uuid)            from public, anon;
revoke execute on function public.mark_donated(uuid)                from public, anon;
revoke execute on function public.mark_no_show(uuid)                from public, anon;
revoke execute on function public.get_request_contacts(uuid)        from public, anon;
revoke execute on function public.rate_participant(uuid, integer, text) from public, anon;
grant  execute on function public.expire_old_requests() to anon, authenticated;
