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
