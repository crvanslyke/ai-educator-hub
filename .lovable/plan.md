
Goal: unstick access by bootstrapping the first moderator correctly. This is likely not a “published vs preview” issue.

Diagnosis:
- The app already has a backend-driven manual verification flow:
  - users sign in
  - complete onboarding
  - get `pending_approval`
  - moderators approve them in `/admin`
- The real blocker is the first-moderator bootstrap:
  - `profiles` contains identity data, but moderator access depends on a row in `user_roles`
  - current security rules only allow moderators to manage roles, so the first moderator must be seeded directly in the backend
- Your screenshot suggests `crvanslyke@gmail.com` exists in `profiles`, which is good, but that alone does not grant admin access
- There is also a reliability issue: `get_user_role()` uses `LIMIT 1` with no ordering, so if a user has both `pending_approval` and `moderator`, the app may read the wrong role

Plan:
1. Seed the initial moderator in the backend
   - Look up the user by the `profiles.email = 'crvanslyke@gmail.com'`
   - Remove any existing `pending_approval` or `rejected` role rows for that same `user_id`
   - Insert a single `moderator` role row for that user
   - Keep this as a backend data operation, not a client-side shortcut

2. Harden role resolution
   - Update the role lookup logic so it is deterministic
   - Preferred fix: make the backend role function prioritize roles in this order:
     `moderator` → `verified_educator` → `pending_approval` → `rejected`
   - This prevents future confusion if multiple rows ever exist

3. Tighten onboarding edge cases
   - Make onboarding resilient if a returning user already has a profile or role row
   - Prevent duplicate inserts from causing a user to get stuck between onboarding and pending

4. Keep the current verification workflow
   - No new admin system is needed from scratch
   - Once `crvanslyke@gmail.com` is seeded as moderator, the existing `/admin` dashboard can handle manual approvals for everyone else

5. Verify the full access path
   - Sign in as `crvanslyke@gmail.com`
   - Confirm the app resolves the role as `moderator`
   - Confirm the navbar shows “Moderator Dashboard”
   - Confirm `/admin` loads the user queue and activity queue
   - Confirm a pending user can be approved from the dashboard

Technical details:
- Current backend pieces already in place:
  - `profiles`
  - `user_roles`
  - role-check helpers
  - moderator-only admin page
- Missing bootstrap piece:
  - first moderator assignment for `crvanslyke@gmail.com`
- Important constraint:
  - do not hardcode moderator status in frontend code or local storage
  - admin access must remain database-backed
- Preview vs published:
  - publishing is not required for role-based access to work
  - the in-app email code flow can work in preview; the blocker is role assignment, not deployment status

Expected result after implementation:
- `crvanslyke@gmail.com` becomes the initial moderator
- that account can access `/admin`
- all future educator verification can happen through the existing moderator dashboard
- no insecure client-side admin bypass is introduced
