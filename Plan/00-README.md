# Rokto Daak: planning docs

| # | File | Who uses it |
|---|---|---|
| 01 | `01-PROJECT-OVERVIEW.md` | Everyone: what we're building and why |
| 02 | `02-TECH-STACK.md` | Claude Code + you (accounts to create) |
| 03 | `03-ARCHITECTURE.md` | Claude Code |
| 04 | `04-DATABASE.md` | Claude Code (SQL to run in Supabase) |
| 05 | `05-FEATURES.md` | Claude Code + design agent |
| 06 | `06-BUILD-PLAN.md` | Claude Code: **the step-by-step checklist** |
| 07 | `07-DESIGN-SYSTEM.md` | **Design agent**: colors, fonts, components, screens |

`../CLAUDE.md` (project root) is read automatically by Claude Code.

## How to start
1. Give `07-DESIGN-SYSTEM.md` (and optionally `05-FEATURES.md`) to the design agent.
   When the designs come back, put the exported tokens/logo in `Plan/design-export/`
   and tell Claude Code to update `07-DESIGN-SYSTEM.md` and `globals.css`.
2. Open Claude Code in `D:\AiBuild\Rokto Daak` and say:
   > Read CLAUDE.md and everything in Plan/. Then start Phase 0 of Plan/06-BUILD-PLAN.md.
   > Stop when a step needs me (🧑) or when the phase is done.
3. After each phase: test it yourself, then say "Start Phase N".

## Manual steps you'll do (🧑)
GitHub repo · Supabase project (Singapore region) · run the SQL migrations ·
Supabase Auth URLs · (optional) Google OAuth · Vercel deploy · GitHub secrets for keep-alive.
