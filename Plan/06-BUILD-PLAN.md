# 06: Step-by-step build plan

Work top to bottom. Each phase ends with **acceptance criteria**. They must all pass
(plus `lint`, `typecheck`, `build`) before you move on. Tick boxes as you go.

Tags: 🧑 = the owner must do this manually (accounts, keys, dashboard clicks).
Claude Code should stop and ask the owner for these.

---

## Phase 0: Project setup
- [x] Scaffold Next.js (latest, App Router, TypeScript, ESLint, Tailwind, `src/` dir, `@/*` alias)
      in the project root `D:\AiBuild\Rokto Daak` with package name `rokto-daak`.
      If `create-next-app` refuses because the folder isn't empty (`CLAUDE.md`, `Plan/`),
      scaffold into a temp folder and move the files up.
- [x] Add scripts: `typecheck` (`tsc --noEmit`), `db:types`.
- [x] Install: `@supabase/supabase-js @supabase/ssr next-intl zod react-hook-form @hookform/resolvers lucide-react sonner date-fns next-themes`.
- [x] Init shadcn/ui; add: button, input, textarea, label, select, dialog, sheet, dropdown-menu,
      tabs, switch, badge, card, avatar, skeleton, separator, popover, calendar, command, radio-group, progress.
- [x] Put the **design tokens** from `07-DESIGN-SYSTEM.md` in `globals.css` (light + dark)
      and map them in the Tailwind theme. Fonts via `next/font`: Hind Siliguri + Inter.
- [x] `next-themes` provider (class strategy), `sonner` Toaster.
- [x] next-intl with a cookie locale (`bn` default), `messages/bn.json` + `en.json` skeletons.
- [x] `.env.example`, `.gitignore` (includes `.env*.local`), README with setup steps.
- [x] Basic layout: TopNav (desktop), BottomNav (mobile), Footer: placeholder links only.
- [ ] 🧑 Create the GitHub repo and push.

**Acceptance:** `npm run dev` shows a styled placeholder home page in Bangla, the language
switch works, dark mode works, and the layout looks right at 360px and 1280px.

---

## Phase 1: Supabase and database
- [x] 🧑 Create a Supabase project (region Singapore) and copy the URL + anon key into `.env.local`.
- [x] Create `supabase/migrations/0001…0004` exactly from `04-DATABASE.md`.
- [x] 🧑 Apply the migrations (CLI `supabase db push`, or paste them in the SQL editor in order).
- [x] `src/lib/supabase/client.ts`, `server.ts`, `middleware.ts` (official `@supabase/ssr` pattern).
- [x] Root `src/proxy.ts` (Next 16 renamed middleware to proxy): session refresh + route protection rules from `03-ARCHITECTURE.md`.
- [x] Generate `src/types/database.types.ts`; typed clients.
- [x] `src/lib/blood.ts` (groups, compatibility, eligibility), `src/lib/data/bd-locations.ts`,
      `src/lib/format.ts` (Bangla digits, phone normalize/format, relative time).
- [x] Unit tests (Vitest) for `blood.ts` and phone normalization.

**Acceptance:** the types generate; a test page can read from `blood_requests` as anon
(empty list, no error); RLS is ON for every table (check in the dashboard); tests pass.

---

## Phase 2: Authentication
- [x] Sign up, login, forgot/reset password pages (F1) with Zod validation and i18n errors.
- [x] `/auth/callback` route (code exchange) + redirect logic.
- [x] 🧑 In Supabase Auth settings: Site URL + redirect URLs (localhost done; Vercel URL in Phase 10);
      TODO later: customize the email templates (Bangla + English text).
- [ ] 🧑 (Optional now) Google OAuth: create a client in Google Cloud → add it in Supabase.
- [x] Google button (hidden if not configured via an env flag `NEXT_PUBLIC_GOOGLE_AUTH=1`).
- [x] Avatar menu with logout.

**Acceptance:** you can sign up → confirm email → land on `/onboarding`; logout/login works;
protected routes redirect to login with `next`; logged-in users can't open `/login`.

---

## Phase 3: Onboarding and profile
- [x] Onboarding wizard (F2): blood group cards, division→district select, phone, etc.
- [x] `to-webp.ts` + crop dialog + avatar upload/remove (F3).
- [x] `/profile/edit` and `/donors/[id]` public profile (without reviews for now). Also a placeholder `/dashboard` until Phase 5.
- [x] Shared components: `BloodGroupBadge`, `BloodGroupPicker`, `LocationSelect`, `UserAvatar`, `PhoneInput`.
- [x] Middleware: force `/onboarding` until `is_onboarded`.

**Acceptance:** a new user completes onboarding on a 360px screen in under a minute; the
avatar uploads as a ~20–50 KB `.webp`; another account can view the public profile
**without** seeing the phone (check the network tab too).

---

## Phase 4: Blood requests
- [x] Create request form (F4) + share buttons + the 3-open-requests limit.
- [x] Feed `/requests` with filters, sort, pagination; `RequestCard` component.
- [x] Details page: public view + owner view (edit, cancel, mark fulfilled).
- [x] Edit request page.
- [x] Open Graph metadata for request pages (text-only preview; no preview image yet).
- [x] Landing page "latest urgent requests" section using the same card.

**Acceptance:** you can create, edit, cancel; the feed filters work; logged out, you see
requests but no phones; the shared link shows a nice preview.

---

## Phase 5: Accept and donation flow
- [x] "I'll donate" button with all disabled states + reasons (F4 details matrix).
- [x] Server Actions calling `accept_request`, `withdraw_response`, `decline_response`,
      `mark_donated`, `mark_no_show`; map error codes → i18n messages.
- [x] Contacts section using `get_request_contacts` with Call (`tel:`) and WhatsApp
      (`https://wa.me/880…`) buttons.
- [x] Dashboard (F9): my requests, my donations, availability switch, eligibility status.

**Acceptance (use 2 test accounts):** A creates an O+ request → B (O−, eligible) accepts →
both see each other's phone, and a third account C sees neither → A marks donated →
B's `last_donated_at` = today, `donation_count` = 1, and B can no longer accept new
requests (not eligible) → the request becomes fulfilled when the units are met.

---

## Phase 6: Donor search and direct requests
- [x] `/donors` search (F6) + `DonorCard`.
- [x] "Send request" → request form with `target_donor_id`; show "Sent to …" on the request.
- [x] Only the target donor can accept a direct request.

**Acceptance:** search returns only available, eligible, compatible donors in the district;
a direct request notifies only that donor.

---

## Phase 7: Notifications
- [x] `NotificationsProvider` (client) with a Realtime subscription + unread count.
- [x] Bell + dropdown (desktop), `/notifications` page (all), mark read / mark all read.
- [x] i18n templates for every `notification_type`.
- [x] Toast on a new notification.

**Acceptance:** with two browsers open, accepting a request makes the requester's bell
update within a few seconds without a refresh.

---

## Phase 8: Ratings and reviews
- [x] "Rate your experience" card (F8) on the request page + dashboard "Needs your rating" list.
- [x] `RatingStars` (input + display), reviews list on the profile.

**Acceptance:** after a donation, both sides can rate once; the profile average updates;
rating before the donation is impossible (also via a direct API call).

---

## Phase 9: Polish
- [x] Reports (F10) + safety notes. Settings page (F11).
- [x] Static pages (F12) with full Bangla + English content.
- [x] Empty states, loading skeletons, `error.tsx`, `not-found.tsx`.
- [x] Accessibility pass: labels, focus rings, contrast, keyboard navigation, `aria-live` for toasts.
- [x] Responsive QA at 360, 390, 768, 1024, 1440 px. Check long Bangla text wrapping.
- [x] Lighthouse mobile: Performance ≥ 85, Accessibility ≥ 95, SEO ≥ 95. (Measured on the production build: 99–100 performance, 98–100 accessibility, 100 SEO.)
- [x] Favicon, `manifest.webmanifest` (name, theme color), OG image.

**Acceptance:** Lighthouse targets met; there are no hardcoded strings (grep for them);
every page is usable in both languages and both themes.

---

## Phase 10: Deploy
- [ ] 🧑 Import the GitHub repo in Vercel; add the env vars; deploy → `roktodaak.vercel.app`.
- [ ] 🧑 Add the production URL to the Supabase Auth Site URL / redirect URLs (and Google OAuth).
- [x] `.github/workflows/keep-alive.yml` (written and tested by hand: HTTP 200) + `ci.yml`: daily cron that POSTs to
      `${SUPABASE_URL}/rest/v1/rpc/expire_old_requests` with the anon key headers.
      (This keeps the free project from pausing and expires old requests.)
      🧑 Add `SUPABASE_URL` and `SUPABASE_ANON_KEY` as GitHub repo secrets.
- [ ] Smoke test the whole flow in production with 2 accounts.

> Step-by-step instructions for every 🧑 item: `Plan/08-DEPLOY-CHECKLIST.md`.

**Acceptance:** the live site works end to end; the keep-alive workflow runs green.

---

## Later (after launch)
- Admin panel (role column + admin-only RLS, review reports, ban users, delete accounts via an Edge Function)
- Web push notifications (PWA + service worker)
- Email digest for urgent nearby requests (free tier of an email service)
- Blood bank / hospital directory
- Map view, distance search
- Donor badges (1, 5, 10 donations)
- Flutter mobile app on the same Supabase backend
