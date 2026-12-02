# 02: Tech stack

All free, no credit card needed.

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js (latest stable, App Router) + TypeScript** | SSR for fast first load and SEO (requests shared on Facebook get good link previews); Server Actions |
| Styling | **Tailwind CSS (latest)** + CSS variables for design tokens | Fast, small CSS, easy theming (light/dark) |
| UI primitives | **shadcn/ui** (Radix based), restyled with our tokens | Accessible components we own |
| Icons | **lucide-react** | Clean, consistent, tree-shakable |
| Forms | **react-hook-form + zod** | Shared validation between client and server |
| i18n | **next-intl** (no locale in the URL, locale stored in a cookie) | Bangla default, English option |
| Backend | **Supabase** (Free plan) | Auth + Postgres + Storage + Realtime in one place |
| Supabase client | **@supabase/ssr** + **@supabase/supabase-js** | Cookie-based auth for Next.js |
| Dates | **date-fns** (with `bn` locale) | Relative times like "২ ঘণ্টা আগে" |
| Toasts | **sonner** | Lightweight |
| Hosting | **Vercel** (Hobby plan) | Zero-config Next.js hosting, free `roktodaak.vercel.app` |
| Code | **GitHub** | Auto-deploy to Vercel on push |
| Keep-alive | **GitHub Actions** cron | Stops the free Supabase project from pausing |

## Free-tier limits to keep in mind (check current values on the pricing pages)

**Supabase Free:** 2 projects, 500 MB database, 1 GB file storage, 5 GB egress,
50,000 monthly active users. **The project pauses after 7 days with no activity.**
→ A GitHub Action pings the database every 3 days (see Build Plan, Phase 10).

**Vercel Hobby:** for personal / non-commercial projects. Fine for a free community project.

## How we stay inside the limits
- Avatars: 400×400 WebP, about 20–50 KB each, so 1 GB holds about 20,000+ users.
- No other user uploads in v1.
- Paginate all lists (20 items per page). Select only the columns you need.
- Use `next/image` with Supabase public URLs. Cache avatar URLs with a `?v=<updated_at>` version param.
- Old requests auto-expire; their rows are small, so there's no need to delete them.

## Environment variables

`.env.local` (never commit; also add them in Vercel project settings):
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxx            # or the newer "publishable" key
NEXT_PUBLIC_SITE_URL=http://localhost:3000    # https://roktodaak.vercel.app in prod
```
The service-role / secret key is **not needed** in v1. Don't add it.

Commit a `.env.example` with the same keys and empty values.

## Accounts the owner must create (manual steps)
1. GitHub account + new repo `rokto-daak`
2. Supabase account → new project "rokto-daak" (region: **Singapore**, closest to Bangladesh)
3. Vercel account (sign in with GitHub)
4. Google Cloud OAuth client (free) for "Sign in with Google". Optional; can come later.
