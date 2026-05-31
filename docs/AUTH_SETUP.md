# Authentication Setup

The app uses Supabase email/password authentication so the core workflow does not depend on email delivery.

The public Request Access flow uses one form for the minimum information needed to review a user: name, email address, institutional website, password, and password confirmation.

In Supabase:

1. Open Authentication settings.
2. Enable Email provider.
3. Turn off email confirmation for now, so new users can create an account without receiving an email.
4. Leave the Lovable Send Email hook disabled unless a separate email provider is configured.

After account creation, users complete the educator profile form and wait for moderator approval.

Password reset emails are intentionally out of scope until the project has a reliable email provider such as Resend or SMTP configured.
