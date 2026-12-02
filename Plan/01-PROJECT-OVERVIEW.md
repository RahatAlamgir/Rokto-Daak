# 01: Project overview

## Name
**Rokto Daak (রক্ত ডাক)** means "a call for blood".
Taglines: **"একটি ডাক, একটি জীবন"** / **"Answer the call, save a life."**

## Problem
In Bangladesh, people who urgently need blood usually post in Facebook groups and
call around. Requests get buried, nobody can see which donors are actually available,
phone numbers get spread publicly, and there's no way to know whether a donor or
requester is reliable.

## Solution
One simple, fast, mobile-friendly website where:
- **Requesters** post a blood request (blood group, hospital, district, urgency, time).
- **Donors** see matching, compatible requests near them and **accept** with one tap.
- Contact details are shared **only between the requester and the donors who accepted**.
- After a donation, both sides **rate** each other, which builds trust over time.
- Donors can be **searched** by blood group and district, and sent a direct request.

## Users
| Role | Who | Main goals |
|---|---|---|
| Visitor | Not logged in | See urgent requests, learn how it works, sign up |
| Member | Any registered user | Can be a requester, a donor, or both. One account type |
| Admin (later) | Project owner | Moderate reports, remove fake requests or users |

Every member can both request and donate. There are no separate account types.

## MVP scope (version 1)
1. Sign up / log in (email + password, Google). Forgot password.
2. Onboarding: name, blood group, district, phone, optional photo.
3. Profile: edit info, WebP avatar, availability toggle, last donation date, donation count, rating.
4. Blood requests: create, list (filters), details, edit/cancel own, auto-expire.
5. Accept flow: donor accepts → contacts are revealed to both → requester marks "donated" or "no-show".
6. Donor search: by blood group (compatible groups) + district, available and eligible donors only.
7. Direct request: send a request to a specific donor from search.
8. In-app notifications (realtime) + unread badge.
9. Ratings: 1–5 stars + optional comment, both directions, after donation.
10. Report a user or request (stored for later moderation).
11. Bangla + English UI, light and dark mode, fully responsive.
12. Static pages: About, How it works, Eligibility basics, Privacy, Terms.

## Out of scope for v1 (later ideas)
- Admin dashboard (Phase "Later" in the build plan)
- SMS / phone OTP (costs money)
- Web push notifications / PWA install
- Maps and distance-based search
- Blood bank and hospital directory
- Donor badges / gamification
- Native app (could be built later in Flutter on the same Supabase backend)

## Success criteria
- A new user can sign up and post a request in **under 2 minutes** on a phone.
- The request page loads in **under 2 seconds** on a 4G mobile connection.
- No phone number is ever visible to someone who shouldn't see it.
- The whole thing runs at **$0/month**.
