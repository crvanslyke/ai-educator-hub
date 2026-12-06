# Moving off Lovable: setup checklist

This branch (`migrate-off-lovable`) runs the Hub on GitHub Pages at
`https://crvanslyke.github.io/ai-educator-hub/` with your own Supabase project. It starts with empty data.

## What changed
- The app works from the `/ai-educator-hub/` subfolder (router basename, links, sign-in redirect).
- The Lovable-only `auth-email-hook` function was removed. Sign-in links are sent by Supabase itself through Resend SMTP (no code needed).
- `.github/workflows/deploy-pages.yml` builds and publishes the site on every push to `main`.
- `package-lock.json` is back in sync.

If you later give the Hub its own domain, set the repository variable `BASE_PATH` to `/` and add the domain under Settings > Pages.

## 1. Resend (email for sign-in links)
Sign-in uses emailed magic links, so email has to work.
1. Sign up at resend.com, verify a sending domain (for example one you already own), and create an API key.

## 2. Supabase
1. Create a new project.
2. **SQL Editor**: run `supabase/setup-core.sql`. Optionally run `supabase/seed-sample-activities.sql`.
3. **Authentication > Sign In / Providers**: make sure Email is enabled.
4. **Authentication > Emails > SMTP Settings**: enable custom SMTP:
   host `smtp.resend.com`, port `465`, username `resend`, password = your Resend API key,
   sender address on your verified domain.
5. **Authentication > URL Configuration**: Site URL `https://crvanslyke.github.io/ai-educator-hub/`,
   and add the same address under Redirect URLs.
6. From **Project Settings > API**, copy the Project URL, publishable (anon) key, and project ref.

## 3. GitHub
1. **Settings > Secrets and variables > Actions > Variables**: add
   `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID`.
2. **Settings > Pages > Source**: choose **GitHub Actions**.
3. Merge this branch into `main` and watch the **Actions** tab.

## 4. Make yourself admin
Sign in once on the live site with craig@AIGoesToCollege.com, then run `supabase/grant-craig-admin.sql` in the SQL Editor.

## Open item
`AGENTS.md` says attachments should be private and downloaded through the authenticated Storage API, but `setup-core.sql` still creates a public `activity-files` bucket and `Submit.tsx` saves public URLs. Fix this before inviting users if attachments should stay restricted.
