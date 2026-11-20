# Make craig@AIGoesToCollege.com a second admin

## Current state
craig@AIGoesToCollege.com hasn't finished signing up yet, so there's no account to promote.

## Steps
1. Craig signs in with craig@AIGoesToCollege.com and fills out the short profile form. The account then shows up as "pending".
2. Craig tells me it's done.
3. I give that account moderator (admin) access. crvanslyke@gmail.com stays an admin too.
4. I check that the account now shows as moderator.

## Faster option
crvanslyke@gmail.com can also do this with no help from me: once the new account is in the moderator dashboard queue, click Approve. That only grants educator access, though. Moderator access still needs step 3.

## Technical details
- A one-time data change replaces the user's role rows in user_roles with a single 'moderator' row, looked up by email from profiles.
- No code changes.
