

## Problem

The auth page shows a "6-digit Sign-In Code" input, but the email sent by the system only contains a magic link — no numeric code. Users see the code field and have nothing to enter.

## Root Cause

The default auth email template uses only `{{ .ConfirmationURL }}` (the magic link). To get a 6-digit code in the email, the template must also include `{{ .Token }}`.

## Solution

Set up custom auth email templates that include BOTH the magic link and the OTP code in the same email. This way:
- Users who can click the link directly (e.g., after publishing) can do so
- Users in preview mode (or who prefer manual entry) can use the 6-digit code

### Steps

1. **Configure email domain** — required before custom templates can be set up. This will prompt you to provide a sender domain.

2. **Scaffold and customize auth email templates** — use the built-in template system to create branded email templates that include both `{{ .ConfirmationURL }}` (magic link) and `{{ .Token }}` (6-digit code) in the magic-link template.

3. **Deploy the auth-email-hook** — activates the custom templates.

4. **Keep the current Auth.tsx UI as-is** — the two-step flow (enter email → enter code) will work correctly once the email actually contains the code.

### Prerequisite

A sender domain is needed (e.g., `notify.aigoestocollege.com`). You'll be prompted to configure DNS records for this domain. Once DNS verifies, the custom emails will start sending automatically.

