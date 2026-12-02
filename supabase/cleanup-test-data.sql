-- One-off: remove ALL test data before launch (run once, then keep for reference).
--
-- Deleting a user from auth.users cascades to everything they own:
-- profile, private phone/birth date, requests, contacts, responses, ratings, reports, notifications.
--
-- WARNING: this removes every account that exists right now. Run it BEFORE real users sign up.

delete from auth.users
where email in (
  'rokto.test1@gmail.com',
  'rokto.test2@gmail.com',
  'rokto.test3@gmail.com'
);

-- Anything the cascade could have missed (should all be 0 afterwards):
-- select count(*) from public.profiles;
-- select count(*) from public.blood_requests;
