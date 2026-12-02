# 04: Database (Supabase Postgres)

Copy each SQL block below into its own migration file in `supabase/migrations/`.
Apply them with the Supabase CLI (`supabase link` → `supabase db push`), or paste them
**in order** into the Supabase Dashboard → SQL Editor.
Then run `npm run db:types` to generate TypeScript types.

## Design principles
- **Public vs private split.** `profiles` and `blood_requests` hold only info that is safe
  to show publicly. Phone numbers and date of birth live in `profile_private` and
  `request_contacts`, which only their owner can read directly.
- **Contacts are revealed only through the RPC `get_request_contacts()`**, and only to
  the requester and the donors who accepted that request.
- **State changes go through RPC functions** (`accept_request`, `mark_donated`, ...).
  They check every rule on the server, so a user can't cheat by calling the API directly.
- **Counters** (`donation_count`, `rating_avg`, `accepted_count`, `units_fulfilled`) are
  only changed by the database, never by the client. Column-level grants enforce this.
- **Notifications store a `type` + `data`, not text.** The UI translates them, so they
  work in both Bangla and English.
- **Phone format:** stored as 11 digits, e.g. `01712345678` (no +88, no spaces). The UI
  accepts `+8801…`, `8801…` or spaces and normalizes the input.

## Entity overview

```
auth.users 1─1 profiles 1─1 profile_private
                 │
                 ├─< blood_requests (requester_id) 1─1 request_contacts
                 │        │
                 │        └─< request_responses >── profiles (donor_id)
                 │                  │
                 │                  └─< ratings (rater_id, ratee_id)
                 ├─< notifications (user_id)
                 └─< reports (reporter_id)
```

---

## 0001_init.sql: types and tables

```sql
-- ===== ENUMS =====
create type public.blood_group as enum ('A+','A-','B+','B-','AB+','AB-','O+','O-');
create type public.urgency_level as enum ('critical','urgent','normal');
create type public.request_status as enum ('open','fulfilled','cancelled','expired');
create type public.response_status as enum ('accepted','withdrawn','declined','donated','no_show');
create type public.gender_type as enum ('male','female','other');
create type public.notification_type as enum (
  'new_request_nearby','direct_request','request_accepted','response_withdrawn',
  'response_declined','marked_donated','request_fulfilled','request_cancelled','new_rating'
);
create type public.report_target as enum ('user','request');

-- ===== PROFILES (public info only) =====
create table public.profiles (
  id               uuid primary key references auth.users(id) on delete cascade,
  full_name        text not null default '' check (char_length(full_name) <= 80),
  blood_group      public.blood_group,
  gender           public.gender_type,
  district         text,                      -- English key from src/lib/data/bd-locations.ts
  upazila          text check (char_length(upazila) <= 80),
  avatar_path      text,                      -- e.g. '<uid>/avatar.webp'
  bio              text check (char_length(bio) <= 300),
  is_available     boolean not null default true,
  last_donated_at  date,
  donation_count   integer not null default 0,
  rating_avg       numeric(3,2) not null default 0,
  rating_count     integer not null default 0,
  is_onboarded     boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index profiles_search_idx on public.profiles (district, blood_group) where is_available;

-- ===== PROFILE PRIVATE (owner-only) =====
create table public.profile_private (
  id             uuid primary key references public.profiles(id) on delete cascade,
  phone          text check (phone ~ '^01[3-9][0-9]{8}$'),
  date_of_birth  date,
  updated_at     timestamptz not null default now()
);

-- ===== BLOOD REQUESTS (public) =====
create table public.blood_requests (
  id                uuid primary key default gen_random_uuid(),
  requester_id      uuid not null references public.profiles(id) on delete cascade,
  target_donor_id   uuid references public.profiles(id) on delete set null, -- direct request
  patient_name      text not null check (char_length(patient_name) between 2 and 80),
  patient_condition text check (char_length(patient_condition) <= 120),   -- e.g. "Surgery", "Thalassemia"
  blood_group       public.blood_group not null,
  units_needed      smallint not null check (units_needed between 1 and 10),
  units_fulfilled   smallint not null default 0,
  accepted_count    smallint not null default 0,
  hospital_name     text not null check (char_length(hospital_name) between 2 and 120),
  hospital_address  text check (char_length(hospital_address) <= 200),
  district          text not null,
  upazila           text check (char_length(upazila) <= 80),
  needed_by         timestamptz not null,
  urgency           public.urgency_level not null default 'normal',
  note              text check (char_length(note) <= 500),
  status            public.request_status not null default 'open',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  check (target_donor_id is null or target_donor_id <> requester_id)
);
create index blood_requests_feed_idx on public.blood_requests (status, needed_by);
create index blood_requests_match_idx on public.blood_requests (district, blood_group) where status = 'open';
create index blood_requests_owner_idx on public.blood_requests (requester_id, created_at desc);

-- ===== REQUEST CONTACTS (private) =====
create table public.request_contacts (
  request_id  uuid primary key references public.blood_requests(id) on delete cascade,
  phone       text not null check (phone ~ '^01[3-9][0-9]{8}$'),
  alt_phone   text check (alt_phone ~ '^01[3-9][0-9]{8}$')
);

-- ===== RESPONSES (a donor accepting a request) =====
create table public.request_responses (
  id          uuid primary key default gen_random_uuid(),
  request_id  uuid not null references public.blood_requests(id) on delete cascade,
  donor_id    uuid not null references public.profiles(id) on delete cascade,
  status      public.response_status not null default 'accepted',
  message     text check (char_length(message) <= 300),
  donated_at  date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (request_id, donor_id)
);
create index request_responses_donor_idx on public.request_responses (donor_id, created_at desc);

-- ===== RATINGS =====
create table public.ratings (
  id           uuid primary key default gen_random_uuid(),
  response_id  uuid not null references public.request_responses(id) on delete cascade,
  rater_id     uuid not null references public.profiles(id) on delete cascade,
  ratee_id     uuid not null references public.profiles(id) on delete cascade,
  stars        smallint not null check (stars between 1 and 5),
  comment      text check (char_length(comment) <= 500),
  created_at   timestamptz not null default now(),
  unique (response_id, rater_id),
  check (rater_id <> ratee_id)
);
create index ratings_ratee_idx on public.ratings (ratee_id, created_at desc);

-- ===== NOTIFICATIONS =====
create table public.notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  type        public.notification_type not null,
  request_id  uuid references public.blood_requests(id) on delete cascade,
  actor_id    uuid references public.profiles(id) on delete set null,
  data        jsonb not null default '{}'::jsonb,
  read_at     timestamptz,
  created_at  timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);

-- ===== REPORTS =====
create table public.reports (
  id           uuid primary key default gen_random_uuid(),
  reporter_id  uuid not null references public.profiles(id) on delete cascade,
  target_type  public.report_target not null,
  target_id    uuid not null,
  reason       text not null check (char_length(reason) between 5 and 500),
  created_at   timestamptz not null default now(),
  unique (reporter_id, target_type, target_id)
);
```

---

## 0002_rls.sql: row level security and column grants

```sql
alter table public.profiles          enable row level security;
alter table public.profile_private   enable row level security;
alter table public.blood_requests    enable row level security;
alter table public.request_contacts  enable row level security;
alter table public.request_responses enable row level security;
alter table public.ratings           enable row level security;
alter table public.notifications     enable row level security;
alter table public.reports           enable row level security;

-- ----- profiles: public read, owner edits safe columns only -----
create policy "profiles_select_all" on public.profiles
  for select to anon, authenticated using (true);
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (full_name, blood_group, gender, district, upazila, avatar_path, bio,
              is_available, last_donated_at, is_onboarded)
  on public.profiles to authenticated;

-- ----- profile_private: owner only -----
revoke all on public.profile_private from anon;
create policy "private_select_own" on public.profile_private
  for select to authenticated using (id = (select auth.uid()));
create policy "private_update_own" on public.profile_private
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
revoke insert, update, delete on public.profile_private from authenticated;
grant update (phone, date_of_birth) on public.profile_private to authenticated;

-- ----- blood_requests: public read, owner creates/edits/cancels -----
create policy "requests_select_all" on public.blood_requests
  for select to anon, authenticated using (true);
create policy "requests_insert_own" on public.blood_requests
  for insert to authenticated with check (requester_id = (select auth.uid()));
create policy "requests_update_own" on public.blood_requests
  for update to authenticated
  using (requester_id = (select auth.uid()))
  with check (requester_id = (select auth.uid()) and status in ('open','cancelled','fulfilled'));
revoke insert, update, delete on public.blood_requests from anon, authenticated;
grant insert (requester_id, target_donor_id, patient_name, patient_condition, blood_group,
              units_needed, hospital_name, hospital_address, district, upazila,
              needed_by, urgency, note)
  on public.blood_requests to authenticated;
grant update (patient_name, patient_condition, units_needed, hospital_name, hospital_address,
              district, upazila, needed_by, urgency, note, status)
  on public.blood_requests to authenticated;

-- ----- request_contacts: only the requester reads/writes directly -----
revoke all on public.request_contacts from anon;
create policy "contacts_owner_all" on public.request_contacts
  for all to authenticated
  using (exists (select 1 from public.blood_requests q
                 where q.id = request_id and q.requester_id = (select auth.uid())))
  with check (exists (select 1 from public.blood_requests q
                      where q.id = request_id and q.requester_id = (select auth.uid())));

-- ----- request_responses: donor or requester can read; writes only via RPC -----
revoke all on public.request_responses from anon;
revoke insert, update, delete on public.request_responses from authenticated;
create policy "responses_select_participants" on public.request_responses
  for select to authenticated
  using (donor_id = (select auth.uid())
         or exists (select 1 from public.blood_requests q
                    where q.id = request_id and q.requester_id = (select auth.uid())));

-- ----- ratings: public read; writes only via RPC -----
create policy "ratings_select_all" on public.ratings
  for select to anon, authenticated using (true);
revoke insert, update, delete on public.ratings from anon, authenticated;

-- ----- notifications: owner reads, marks read, deletes -----
revoke all on public.notifications from anon;
create policy "notif_select_own" on public.notifications
  for select to authenticated using (user_id = (select auth.uid()));
create policy "notif_update_own" on public.notifications
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "notif_delete_own" on public.notifications
  for delete to authenticated using (user_id = (select auth.uid()));
revoke insert, update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;

-- ----- reports: insert own, read own -----
revoke all on public.reports from anon;
create policy "reports_insert_own" on public.reports
  for insert to authenticated with check (reporter_id = (select auth.uid()));
create policy "reports_select_own" on public.reports
  for select to authenticated using (reporter_id = (select auth.uid()));

-- ----- realtime for notifications -----
alter publication supabase_realtime add table public.notifications;
```

---

## 0003_functions.sql: helpers, triggers, RPCs

```sql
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
```

---

## 0004_storage.sql: avatars bucket

```sql
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 204800, array['image/webp'])  -- max 200 KB, WebP only
on conflict (id) do nothing;

-- Path format: '<user-id>/avatar.webp'
create policy "avatars_public_read" on storage.objects
  for select using (bucket_id = 'avatars');
create policy "avatars_insert_own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatars_update_own" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatars_delete_own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
```

Public URL: `${SUPABASE_URL}/storage/v1/object/public/avatars/<uid>/avatar.webp?v=<profiles.updated_at>`

---

## Client-side error mapping
RPCs raise short error codes. Map them to translated messages in `messages/*.json` under `errors.*`:

| Code | English message |
|---|---|
| `not_authenticated` | Please log in first. |
| `request_not_found` | This request no longer exists. |
| `request_not_open` | This request is closed or expired. |
| `cannot_accept_own_request` | You can't accept your own request. |
| `not_target_donor` | This request was sent to another donor. |
| `blood_group_not_compatible` | Your blood group isn't compatible with this request. |
| `not_eligible_yet` | It hasn't been long enough since your last donation. |
| `phone_required` | Add your phone number in your profile first. |
| `already_responded` | You've already responded to this request. |
| `not_allowed` / `invalid_status` | This action isn't available. |
| `not_donated_yet` | You can rate only after the donation is confirmed. |
| `already_rated` | You've already rated this. |

## Common queries (for `queries.ts` files)
- **Feed:** `blood_requests` where `status='open'` and `needed_by > now() - 12h`, optional
  filters for `blood_group` (or compatible groups for "requests I can help with") and
  `district`. Order: urgency (critical → urgent → normal), then `needed_by` ascending.
  Join requester `profiles(full_name, avatar_path, rating_avg, rating_count)`.
- **Donor search:** `profiles` where `is_available`, `blood_group in compatible(...)`,
  `district = X`, and (`last_donated_at is null` or `<= today - 120 days`), excluding self.
  Exact blood group matches first, then `rating_avg desc`.
- **My dashboard:** my requests (+ responses) and my responses (+ request).
- **Profile reviews:** `ratings` where `ratee_id = X` order by `created_at desc` limit 10,
  join rater name/avatar.

---

## 0005_open_request_limit.sql: open request limit (added after QA)

The "max 3 open requests per person" rule is also enforced by a `before insert` trigger on
`blood_requests` (`enforce_open_request_limit`, error code `too_many_open_requests`), so it holds
even when someone calls the API directly. File: `supabase/migrations/0005_open_request_limit.sql`.
