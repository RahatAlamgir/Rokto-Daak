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
