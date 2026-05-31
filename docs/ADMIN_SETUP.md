# Admin Setup

The app already has an admin hub at `/admin`. Access is limited to users with the `moderator` role.

To create the first moderator:

1. Sign in to the app once with the email address that should become the administrator.
2. In a secure local terminal, run:

```bash
SUPABASE_URL="https://your-project.supabase.co" \
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key" \
ADMIN_EMAIL="you@example.edu" \
npm run admin:grant-moderator
```

Never put `SUPABASE_SERVICE_ROLE_KEY` in Vercel public environment variables or browser code. It is only for private local setup tasks like this.

After the command succeeds, sign out and sign back in. The navigation should show the Moderator Dashboard link, and `/admin` should be available.
