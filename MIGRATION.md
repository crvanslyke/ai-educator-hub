# Moving off Lovable: setup checklist

This branch (`migrate-off-lovable`) runs the Hub on Cloudflare Pages with your own Supabase project. It starts with empty data.

## What changed
- The Lovable-only `auth-email-hook` function was removed. Sign-in links are sent by Supabase itself through Resend SMTP (no code needed).
- `package-lock.json` is back in sync.
- The app can also run from a subfolder if you ever set `BASE_PATH` at build time; on Cloudflare it runs at the root and needs nothing.
- `netlify.toml` is included in case you ever move to Netlify. Cloudflare ignores it.

## 1. Resend (email for sign-in links)
Sign-in uses emailed magic links, so email has to work.
Sign up at resend.com, verify a sending domain (for example one you already own), and create an API key.

## 2. Supabase
1. Create a new project.
2. **SQL Editor**: run `supabase/setup-core.sql`. Optionally run `supabase/seed-sample-activities.sql`.
3. **Authentication > Sign In / Providers**: make sure Email is enabled.
4. **Authentication > Emails > SMTP Settings**: enable custom SMTP:
   host `smtp.resend.com`, port `465`, username `resend`, password = your Resend API key,
   sender address on your verified domain.
5. From **Project Settings > API**, copy the Project URL, publishable (anon) key, and project ref.

## 3. Cloudflare Pages
1. At dash.cloudflare.com, go to **Workers & Pages > Create > Pages > Import an existing Git repository**, connect GitHub, and pick this repo.
2. Settings: production branch `main`, framework preset **Vite** (or None), build command `npm run build`, output directory `dist`.
3. **Environment variables**: `NODE_VERSION` = `22`, plus `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID` from step 2.
4. **Save and Deploy**. Note the address it gives you (`<project>.pages.dev`).
5. Back in Supabase, **Authentication > URL Configuration**: set Site URL to that address and add it under Redirect URLs.

## 4. Make yourself admin
Sign in once on the live site with craig@AIGoesToCollege.com, then run `supabase/grant-craig-admin.sql` in the SQL Editor.

## Open item
`AGENTS.md` says attachments should be private and downloaded through the authenticated Storage API, but `setup-core.sql` still creates a public `activity-files` bucket and `Submit.tsx` saves public URLs. Fix this before inviting users if attachments should stay restricted.
