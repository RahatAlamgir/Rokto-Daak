# Rokto Daak (রক্ত ডাক): instructions for Claude Code

Rokto Daak is a free, responsive blood donation website for Bangladesh.
People sign up, set their blood group and location, post **blood requests ("ডাক")**,
and donors **accept** those requests. After a donation, both sides **rate** each other.

> Budget: **$0**. Every service must stay on a free tier with no credit card.

## Read these before writing code

| File | What it covers |
|---|---|
| `Plan/01-PROJECT-OVERVIEW.md` | Vision, users, MVP scope and what is out of scope |
| `Plan/02-TECH-STACK.md` | Tools, free-tier limits, env variables |
| `Plan/03-ARCHITECTURE.md` | Folder structure, routes, data flow, auth flow |
| `Plan/04-DATABASE.md` | Full SQL schema, RLS policies, triggers, storage |
| `Plan/05-FEATURES.md` | Detailed behaviour and business rules for every feature |
| `Plan/06-BUILD-PLAN.md` | **Step-by-step phases. Work through it in order.** |
| `Plan/07-DESIGN-SYSTEM.md` | Colors, typography, components, screens (for UI work) |

## How to work

1. Work **one phase at a time** from `Plan/06-BUILD-PLAN.md`. Don't start the next phase
   until the current phase's acceptance criteria all pass.
2. When a task is done, tick its checkbox (`- [x]`) in `06-BUILD-PLAN.md`.
3. If a plan doc is wrong or unclear, fix it and say what changed instead of quietly
   doing something different.
4. Use the **latest stable** versions of the libraries. Check the official docs for
   current APIs. Don't rely on older patterns (for example, use `@supabase/ssr`, not
   the deprecated auth-helpers).
5. After each phase, run `npm run lint`, `npm run typecheck` and `npm run build`.
   All three must pass.

## Non-negotiable rules

- **Privacy first.** Phone numbers are never public. They live in private tables and
  are shown only through the rules in `04-DATABASE.md` (after a donor accepts a request).
- **RLS on every table.** Never use the Supabase service-role key in browser code.
  Never commit `.env*` files.
- **Mobile-first.** Most users are on cheap Android phones on mobile data. Every page
  must work well at 360px wide and load fast.
- **Bilingual.** All UI text comes from `messages/bn.json` and `messages/en.json`.
  Hardcoded strings in components are not allowed. Bangla is the default language.
- **Images.** Avatars are resized to 400×400 and converted to WebP in the browser
  before upload (`src/lib/image/to-webp.ts`).
- **Design tokens only.** Use the colors, spacing and radii from
  `07-DESIGN-SYSTEM.md` (via Tailwind theme / CSS variables). No random hex values.
- **TypeScript strict.** No `any`. Validate all form input with Zod on both client and server.
- **Server Components by default.** Add `"use client"` only where it's needed. Do
  mutations through Server Actions.
- Never show medical advice beyond the simple eligibility rules in `05-FEATURES.md`.

## Commands (after Phase 0)

```bash
npm run dev         # local dev server
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm run build       # production build
npm run db:types    # regenerate src/types/database.types.ts from Supabase
```
