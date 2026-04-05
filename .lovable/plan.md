

## Remove the code entry step — make sign-in link-only

The sign-in flow will be simplified: the user enters their email, receives a magic link, and clicks it to sign in. No 6-digit code field.

### Changes

**1. Simplify `src/pages/Auth.tsx`**
- Remove the `code` state and `sent` state
- Remove the two-step form (email → code entry)
- Replace with a single form: enter email → "Email Me a Sign-In Link"
- After submission, show a confirmation message ("Check your email for your sign-in link") with an option to resend or change email
- Remove `verifyOtp` call entirely — authentication completes when the user clicks the link in their email
- Keep `signInWithOtp` with `shouldCreateUser: true`

**2. Update copy throughout**
- Button: "Email Me a Sign-In Link" (not "Code")
- Toast: "Check your email for your sign-in link"
- Helper text: remove references to "code" and "6-digit"
- Keep the note about preview mode but reword for link-based flow

**3. No backend changes needed**
- The `auth-email-hook` and magic-link template already handle the link correctly
- The template already has the `{!token}` fallback that shows "Click the button below to sign in"

