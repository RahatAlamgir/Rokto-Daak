# Rokto Daak (রক্ত ডাক)

Free, mobile-first blood donation website for Bangladesh. Bangla first, English second.
Stack: Next.js (App Router) + TypeScript, Tailwind CSS, shadcn/ui, next-intl, Supabase.

People sign up, post a blood request (a "ডাক"), donors accept it, and afterwards both sides rate each other.
Phone numbers are never public: they are shown only to the requester and the donors who accepted.

## Setup

```powershell
npm install
copy .env.example .env.local   # then fill in the Supabase values
npm run dev
```

Open http://localhost:3000.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` (run `npx next typegen` first if it complains about route types) |
| `npm test` | Unit tests (blood rules, phone, locations, donate state) |
| `npm run build` | Production build |
| `npm run db:types` | Regenerate `src/types/database.types.ts` from the live database |

## Environment variables

| Name | Meaning |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL, e.g. `https://xxxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | The public "anon" / "publishable" key (safe for the browser, protected by row-level security) |
| `NEXT_PUBLIC_SITE_URL` | Where the site lives: `http://localhost:3000` locally, the Vercel address in production |
| `NEXT_PUBLIC_GOOGLE_AUTH` | Set to `1` only after Google sign-in is configured in Supabase |

Never use the Supabase service-role / secret key in this app, and never commit `.env*` files (only `.env.example`).

## Structure

```
Plan/                 planning docs (06-BUILD-PLAN.md is the checklist, 08-DEPLOY-CHECKLIST.md is for launch)
messages/             bn.json (default) and en.json: all UI text
public/               static files
scripts/              one-off helper scripts
supabase/             SQL migrations (0001 tables, 0002 security, 0003 functions, 0004 storage) and setup-all.sql
tests/                unit tests
.github/workflows/    ci.yml (lint, types, tests, build) and keep-alive.yml (daily database ping)
src/
  app/                routes and layouts
    (public)/         landing page and static pages (about, privacy, ...)
    (auth)/           login, signup, password reset
    (app)/            pages for logged-in users (dashboard, requests, donors, notifications, settings, ...)
  components/
    ui/               shadcn components
    layout/           top bar, bottom bar, footer, language and theme switches
    shared/           small reusable pieces (avatar, blood group badge, form fields, rating stars, ...)
    providers/        theme provider
  features/           one folder per feature: auth, profile, requests, responses,
                      donors, dashboard, notifications, ratings, reports, settings, static
  i18n/               next-intl config, cookie locale, setLocale action
  lib/                helpers (supabase clients, blood rules, phone, locations, image to WebP)
  types/              generated database types
```

Design tokens live in `src/app/globals.css` and follow `Plan/07-DESIGN-SYSTEM.md`.
Use token classes (`bg-primary`, `text-muted-foreground`, ...) and never raw hex values.

## Deploying

Follow `Plan/08-DEPLOY-CHECKLIST.md`. In short: push to GitHub, import the repo in Vercel with the
environment variables above, add the live address to Supabase's allowed redirect URLs, and add the
`SUPABASE_URL` and `SUPABASE_ANON_KEY` secrets so the daily keep-alive workflow can run.
