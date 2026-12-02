# 08. Deploy checklist (Phase 10)

Everything marked 🧑 needs your own accounts. Do them in this order. Each step says how to know it worked.

## 1. Put the code on GitHub 🧑

The project is already a git repository on branch `main` with nothing committed yet.
`.env.local` is ignored, so your keys will not be uploaded.

1. On github.com click **New repository**. Name: `rokto-daak`. Leave it empty (no README, no .gitignore). Private or public both work.
2. In the project folder run these, one at a time (replace `YOUR-NAME`):

```powershell
git add -A
git status
git commit -m "Rokto Daak: first version"
git remote add origin https://github.com/YOUR-NAME/rokto-daak.git
git push -u origin main
```

Check `git status` before committing: you must **not** see `.env.local` in the list.
Works when: the files appear on GitHub and the **Actions** tab shows the `CI` workflow going green.

## 2. Deploy on Vercel 🧑

1. Go to vercel.com and sign in with GitHub. Click **Add New → Project** and import `rokto-daak`.
2. Framework is detected as Next.js. Do not change the build settings.
3. Open **Environment Variables** and add (same values as your `.env.local`):

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://uhyyoflvvdwruwhwnprm.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your publishable key (starts with `sb_publishable_`) |
| `NEXT_PUBLIC_SITE_URL` | `https://roktodaak.vercel.app` (use the real address Vercel gives you) |

4. Click **Deploy**. If the name `roktodaak` is taken, pick another under Settings → Domains, and use that address everywhere below.
5. If the address Vercel gave you differs from what you typed for `NEXT_PUBLIC_SITE_URL`, fix the variable and **Redeploy**.

Works when: the home page opens on the Vercel address.

## 3. Tell Supabase about the live address 🧑

Supabase dashboard → **Authentication → URL Configuration**:

- **Site URL:** `https://roktodaak.vercel.app`
- **Redirect URLs:** add `https://roktodaak.vercel.app/**` and keep `http://localhost:3000/**` for local work.

Without this, the links in confirmation and password-reset emails point to the wrong place.

## 4. Turn email confirmation back on 🧑

Earlier, "Confirm email" was switched off to make testing easy. Before real users arrive:

1. Supabase → **Authentication → Sign In / Providers → Email** → turn **Confirm email** on.
2. Supabase → **Authentication → Emails** → edit the **Confirm signup** and **Reset password** templates (short Bangla + English text is best).
3. The free Supabase email sender is limited to a few emails per hour. If signups grow, add a free SMTP service later (Authentication → SMTP Settings).

## 5. Keep-alive workflow 🧑

The free Supabase project pauses after a week of no activity. `.github/workflows/keep-alive.yml` calls the database once a day to prevent that (and to expire old requests).

1. GitHub repo → **Settings → Secrets and variables → Actions → New repository secret**. Add two:
   - `SUPABASE_URL` = `https://uhyyoflvvdwruwhwnprm.supabase.co`
   - `SUPABASE_ANON_KEY` = the same publishable key
2. **Actions → Keep alive → Run workflow**.

Works when: the run turns green. A red run with a message about secrets means step 1 is missing.

## 6. Optional: Google sign-in 🧑

Needs a free Google Cloud OAuth client. Add `https://uhyyoflvvdwruwhwnprm.supabase.co/auth/v1/callback` as an authorised redirect URI, paste the client id and secret in Supabase → Providers → Google, then set `NEXT_PUBLIC_GOOGLE_AUTH=1` in Vercel and redeploy.

## 7. Clean up test data 🧑

Before announcing the site, remove the test accounts, requests, ratings and the test report from Supabase (Table editor, or ask Claude to write the SQL for you to run).

## 8. Smoke test on the live site

Use two accounts (two browsers, or one normal and one private window):

1. Sign up and confirm by email; finish onboarding with a phone number.
2. Account A posts a request. Account B sees it in the list.
3. B accepts. Both see each other's phone number; nobody else does.
4. A marks it donated. Both rate each other.
5. Switch language and theme; open /about, /privacy, /terms.
6. Open a request link in a chat app and check the preview card.

Works when: all six steps pass with no errors.
