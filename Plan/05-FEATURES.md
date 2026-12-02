# 05: Features and business rules

Each feature below lists: **what the user sees**, **rules**, and **edge cases**.
DB details are in `04-DATABASE.md`; screen design is in `07-DESIGN-SYSTEM.md`.

---

## F1. Authentication
**Screens:** Login, Sign up, Forgot password, Reset password.

- Sign up: full name, email, password (min 8 chars), confirm password, "I agree to Terms" checkbox.
- Login: email + password, "Continue with Google", link to forgot password.
- After email confirmation or Google login → `/auth/callback` → `/onboarding` if
  `is_onboarded = false`, otherwise to `next` param or `/dashboard`.
- Logout from the avatar menu (desktop) or Settings (mobile).

**Edge cases:** unconfirmed email → show "Check your inbox" with a resend button. A wrong
password shows a generic error (never say "email not found").

---

## F2. Onboarding (required once)
A 3-step wizard with a progress bar, built to be quick on a phone:

1. **Blood group** *(required)*: 8 big tappable cards (A+, A-, B+, B-, AB+, AB-, O+, O-)
   + "I don't know" link → short info text and they can skip donor features
   (they can still request blood).
2. **Location** *(required)*: Division → District (searchable select), Upazila (optional free text).
3. **Contact & donor info**: Phone *(required, BD format)*, Gender *(optional)*,
   Date of birth *(optional, used only for the 18–60 age check)*, Last donation date
   (date or "Never donated"), Available to donate toggle (default on), Photo (optional, see F3).

On finish: save to `profiles` + `profile_private`, set `is_onboarded = true` → `/dashboard`
with a welcome toast.

---

## F3. Profile
**Edit profile** (`/profile/edit`): all onboarding fields + bio (300 chars).

**Avatar upload:**
1. User picks an image (`accept="image/*"`, max 10 MB original).
2. Open a simple **square crop** dialog (e.g. `react-easy-crop`, lightweight).
3. `src/lib/image/to-webp.ts`: draw the crop onto a canvas at **400×400** → `canvas.toBlob(..., 'image/webp', 0.8)`.
   If the result is > 200 KB, retry at quality 0.6.
4. Upload to bucket `avatars` at path `<uid>/avatar.webp` with `upsert: true`, `contentType: 'image/webp'`.
5. Save `avatar_path` → show the new image (URL with `?v=<timestamp>` to bust the cache).
6. "Remove photo" deletes the object and sets `avatar_path = null`.
Fallback: the avatar shows initials on a tinted background.

**Public donor profile** (`/donors/[id]`): avatar, name, blood group badge, district,
"Available" / "Not available" / "Eligible again on <date>", donation count, rating stars
(avg + count), member since, bio, latest 10 reviews. Buttons: **"Send a request (ডাক দিন)"**
(→ F6) and **Report**. **The phone is never shown here.**

**Availability toggle:** visible on the dashboard as a big switch ("I'm available to donate").

---

## F4. Blood requests (ডাক)

### Create (`/requests/new`)
Fields:
| Field | Rule |
|---|---|
| Patient name | required, 2–80 |
| Blood group | required (picker) |
| Units (bags) | 1–10, stepper, default 1 |
| Urgency | Critical / Urgent / Normal (segmented control, default Urgent) |
| Needed by | date + time, must be in the future, max 30 days ahead |
| Hospital name | required, 2–120 |
| Hospital address | optional |
| District | required, default = user's district |
| Upazila | optional |
| Patient condition | optional, short (e.g. "Surgery", "Thalassemia", "Dengue") |
| Contact phone | required, prefilled from profile, editable |
| Alternative phone | optional |
| Note | optional, 500 chars |

On submit: insert `blood_requests` → insert `request_contacts` (if the second insert fails,
delete the request and show an error) → redirect to `/requests/[id]` with a success
toast + **Share** buttons (Facebook, WhatsApp, Messenger, copy link).

**Limit:** max 3 open requests per user at the same time (check in the Server Action).

### Feed (`/requests`)
- Filters: blood group (chips), district (select), toggle **"Requests I can donate to"**
  (members only: uses `compatible_donor_groups` against my blood group).
- Sort: urgency, then nearest `needed_by`.
- Card shows: blood group badge, urgency chip, units ("2 bags · 1 accepted"), hospital,
  district, time left ("needed in 3 hours" / "needed by tomorrow 10 AM"), requester name + rating.
- 20 per page, "Load more".

### Details (`/requests/[id]`)
- Everyone: all public info + share buttons + status.
- **Requester (owner):** list of donors who accepted (avatar, name, blood group, rating,
  **phone with Call / WhatsApp buttons**), each with actions: **Mark donated**, **No-show**,
  **Decline**. Plus Edit and Cancel request. "Mark fulfilled" closes it manually.
- **Compatible member (not yet accepted):** big **"আমি রক্ত দেব / I'll donate"** button →
  confirm dialog ("Your phone number will be shared with the requester") + optional message → `accept_request`.
- **Donor who accepted:** sees the requester contact (Call / WhatsApp), "Withdraw" button,
  and status ("Waiting for confirmation" → "Donation confirmed ✓").
- **Incompatible / ineligible member:** button disabled with the reason, plus a
  "Share this request" CTA so they can still help.
- **Visitor:** "Log in to donate" button.

### Status lifecycle
```
open ──(units met via mark_donated)──► fulfilled
  │──(owner)──────────────────────────► fulfilled / cancelled
  └──(needed_by + 12h passed)─────────► expired   (expire_old_requests, also hidden in feed)
```
Editing is allowed only while `open`. Units can't be set below `units_fulfilled`.

---

## F5. Accepting and the donation flow
Response states: `accepted → donated | no_show | declined | withdrawn`.

Rules (enforced in `accept_request`):
- Donor must be logged in, have a phone, a compatible blood group, and be eligible
  (last donation ≥ 120 days ago or never).
- You can't accept your own request. A direct request can only be accepted by its target donor.
- One response per donor per request; a donor who withdrew can accept again.
- No hard limit on the number of acceptances. The UI shows "Enough donors? Decline extras politely."

**Eligibility helper (UI only, `src/lib/blood.ts`):**
- `DONATION_GAP_DAYS = 120` (same as the SQL function).
- `nextEligibleDate(lastDonated)`, `isEligible(lastDonated)`.
- Age 18–60 if DOB is set (UI warning only, no hard block).
- Show the "Eligibility basics" page link. Text must say: *"These are general guidelines.
  The blood bank/doctor makes the final decision."*

---

## F6. Donor search and direct request
`/donors`: blood group (required) + district (required, default mine) + toggle
"Include compatible groups".
Results: donor cards (avatar, name, blood group, district/upazila, rating, donations,
"Last donated 5 months ago"). Only available and eligible donors appear. 20 per page.

**Direct request:** on a donor card or profile → "ডাক দিন / Send request" → the same form
as F4 (blood group prefilled) with `target_donor_id` set → only that donor is notified
and can accept. Show the target donor's name on the request page ("Sent to Rahim").

---

## F7. Notifications
- Bell icon with an unread count in the nav, a `/notifications` page, and a dropdown preview
  on desktop.
- Realtime: subscribe to `INSERT` on `notifications` where `user_id = me` → bump the
  count + show a toast.
- Each type is rendered from i18n templates using `data`, e.g.
  `new_request_nearby`: "{blood_group} রক্ত প্রয়োজন: {hospital}, {district}".
- Clicking opens the related request and marks it read. "Mark all as read" button.
- Optional (later): the browser Notification API when the tab is in the background.

---

## F8. Ratings and reviews
- After a response is `donated`, both requester and donor see a **"Rate your experience"**
  card (on the request page and the dashboard).
- 1–5 stars (required) + comment (optional, 500 chars) → `rate_participant`.
- One rating per person per donation; ratings can't be edited (keeps it simple and honest).
- Profile shows the average (1 decimal) + count + the latest reviews.
- Show "New" instead of stars when `rating_count = 0`.

---

## F9. Dashboard (`/dashboard`)
- Greeting + availability switch + eligibility status ("You can donate again on 12 Mar").
- Quick actions: **ডাক দিন (Request blood)**, **Find donors**.
- "My requests" tabs: Open / Past, each with a status + accepted count.
- "My donations" (responses): Accepted / Completed / Other.
- "Needs your rating" list.
- Stats: total donations, rating, "lives helped" (= donation_count).

---

## F10. Reports and safety
- "Report" on request detail and donor profile → dialog with reasons (Fake request,
  Asking for money, Harassment, Wrong information, Other + text) → `reports` insert.
- A visible safety note on request pages: **"Never pay money for blood donation. Report anyone who asks."**
- Admin review comes later (Supabase dashboard is enough for now).

---

## F11. Settings (`/settings`)
Language (বাংলা / English), Theme (Light / Dark / System), Change password,
**Delete account** (confirm by typing "DELETE") → a Server Action that signs out.
Deleting an `auth.users` row needs the service key, so for v1 the action clears the
profile data, sets the profile unavailable, signs out, and logs a request. Note this in
the code as a TODO for the admin phase.

---

## F12. Static pages
- **Landing (`/`):** hero (tagline + "ডাক দিন" and "রক্ত দিতে চাই" CTAs), live stats
  (open requests, donors, donations), latest 6 urgent requests, How it works (3 steps),
  compatibility chart, safety note, footer.
- **How it works**, **Eligibility basics** (simple, with a disclaimer), **About**,
  **Privacy** (what we store, who sees your phone), **Terms**.

---

## i18n notes
- Default locale `bn`; switcher stored in the `NEXT_LOCALE` cookie.
- Numbers and dates are shown in Bangla digits when the locale is `bn`
  (`Intl.NumberFormat('bn-BD')`, date-fns `bn` locale).
- Blood group labels stay in Latin letters in both languages (A+, O−). That's the common usage.
- District names: `src/lib/data/bd-locations.ts` stores `{ key: 'Dhaka', bn: 'ঢাকা', division: 'Dhaka' }`.
  The DB stores the English key.

### Bangladesh divisions and districts (64): for `bd-locations.ts`
Add Bangla names for each and double-check spellings.
- **Dhaka (13):** Dhaka, Faridpur, Gazipur, Gopalganj, Kishoreganj, Madaripur, Manikganj, Munshiganj, Narayanganj, Narsingdi, Rajbari, Shariatpur, Tangail
- **Chattogram (11):** Bandarban, Brahmanbaria, Chandpur, Chattogram, Cox's Bazar, Cumilla, Feni, Khagrachhari, Lakshmipur, Noakhali, Rangamati
- **Rajshahi (8):** Bogura, Chapai Nawabganj, Joypurhat, Naogaon, Natore, Pabna, Rajshahi, Sirajganj
- **Khulna (10):** Bagerhat, Chuadanga, Jashore, Jhenaidah, Khulna, Kushtia, Magura, Meherpur, Narail, Satkhira
- **Barishal (6):** Barguna, Barishal, Bhola, Jhalokati, Patuakhali, Pirojpur
- **Sylhet (4):** Habiganj, Moulvibazar, Sunamganj, Sylhet
- **Rangpur (8):** Dinajpur, Gaibandha, Kurigram, Lalmonirhat, Nilphamari, Panchagarh, Rangpur, Thakurgaon
- **Mymensingh (4):** Jamalpur, Mymensingh, Netrokona, Sherpur

### Blood compatibility (red cells): `src/lib/blood.ts`
| Recipient | Can receive from |
|---|---|
| O− | O− |
| O+ | O−, O+ |
| A− | O−, A− |
| A+ | O−, O+, A−, A+ |
| B− | O−, B− |
| B+ | O−, O+, B−, B+ |
| AB− | O−, A−, B−, AB− |
| AB+ | everyone |

The UI always prefers an **exact match** and labels the others "compatible".
