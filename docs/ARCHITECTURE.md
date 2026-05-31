# Architecture — AI Learning Activity Repository

## System Overview

```
┌─────────────────────────────────────────────────────┐
│                    Client (SPA)                     │
│  React 18 · Vite · Tailwind · shadcn/ui             │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────┐  │
│  │  Pages   │  │  Hooks   │  │  Components      │  │
│  │ (routes) │  │ (useAuth)│  │ (Navbar, Footer) │  │
│  └────┬─────┘  └────┬─────┘  └──────────────────┘  │
│       │              │                               │
│       └──────┬───────┘                               │
│              ▼                                       │
│  ┌──────────────────────┐                            │
│  │  Supabase JS Client  │                            │
│  └──────────┬───────────┘                            │
└─────────────┼───────────────────────────────────────┘
              │ HTTPS
              ▼
┌─────────────────────────────────────────────────────┐
│              Lovable Cloud (Supabase)                │
│  ┌──────────────┐  ┌───────────────────────────┐    │
│  │  PostgreSQL   │  │  Edge Functions            │    │
│  │  + RLS        │  │  ├ auth-email-hook         │    │
│  │  + pgmq       │  │  └ process-email-queue     │    │
│  │  + pg_cron    │  └───────────────────────────┘    │
│  └──────────────┘                                    │
│  ┌──────────────┐  ┌───────────────────────────┐    │
│  │  Auth         │  │  Storage                   │    │
│  │  (magic link) │  │  (activity-files bucket)   │    │
│  └──────────────┘  └───────────────────────────┘    │
└─────────────────────────────────────────────────────┘
```

## Authentication Flow

```
User                  Client                 Auth Service          Email
 │                      │                        │                   │
 │  Enter email         │                        │                   │
 │─────────────────────>│                        │                   │
 │                      │  signInWithOtp(email)  │                   │
 │                      │───────────────────────>│                   │
 │                      │                        │  auth-email-hook  │
 │                      │                        │──────────────────>│
 │                      │                        │                   │  Magic link email
 │                      │                        │                   │─────────────────>User
 │                      │                        │                   │
 │  Click magic link    │                        │                   │
 │─────────────────────>│                        │                   │
 │                      │  onAuthStateChange     │                   │
 │                      │<───────────────────────│                   │
 │                      │                        │                   │
 │                      │  Check profile exists? │                   │
 │                      │  Check user role?      │                   │
 │                      │                        │                   │
 │  Redirect based on state                      │                   │
 │  ├ No profile → /onboarding                   │                   │
 │  ├ pending_approval → /pending                │                   │
 │  └ verified/moderator → /browse               │                   │
```

## Route Protection

| Route | Access | Guard |
|-------|--------|-------|
| `/` | Public | `AuthGate` — redirects logged-in users to appropriate page |
| `/auth` | Public | `AuthGate` — redirects logged-in users |
| `/onboarding` | Authenticated, no profile | Direct render |
| `/pending` | Authenticated, `pending_approval` | Direct render |
| `/browse` | `verified_educator`, `moderator` | `ProtectedRoute` |
| `/activity/:id` | `verified_educator`, `moderator` | `ProtectedRoute` |
| `/submit` | `verified_educator`, `moderator` | `ProtectedRoute` |
| `/admin` | `moderator` only | `ProtectedRoute` |

## Database Design

### Entity Relationships

```
auth.users (managed by Supabase)
    │
    ├──< profiles (1:1 via user_id)
    │       full_name, email, institution, academic_role,
    │       grad_student_justification, profile_url
    │       (institutional profile URL used for verification)
    │
    ├──< user_roles (1:1 via user_id)
    │       role: pending_approval | verified_educator | moderator | rejected
    │
    └──< activities (1:many via submitter_id)
            title, subject_area, ai_tools[], category[],
            difficulty, grade_level, status, tags[], file_urls[]
```

### Security Model

- **Row-Level Security (RLS)** enabled on all public tables
- **`has_role(user_id, role)`** — `SECURITY DEFINER` function that checks `user_roles` without triggering RLS recursion
- **`get_user_role(user_id)`** — returns a user's current role
- Moderator actions (role changes, activity publish/reject) restricted via RLS policies using `has_role()`

## Email Pipeline

```
Auth Event ──> auth-email-hook ──> Render template ──> enqueue_email()
                                                            │
                                                      pgmq queue
                                                      (auth_emails)
                                                            │
                                              pg_cron (every 5s)
                                                            │
                                                  process-email-queue
                                                            │
                                                     Email delivery
                                                            │
                                                 email_send_log table
```

- **Priority queues**: `auth_emails` (high) processed before `transactional_emails`
- **Retry logic**: 429 → backoff; 5xx → retry up to 5 times; then DLQ
- **TTL**: Auth emails expire after 15 min; transactional after 60 min

## Key Design Decisions

1. **Passwordless only** — no passwords to manage, reduced attack surface
2. **Roles in separate table** — prevents privilege escalation via profile manipulation
3. **SECURITY DEFINER functions** — avoids infinite RLS recursion when checking roles
4. **Client-side filtering** — activities are fetched once and filtered in-browser for responsive search (suitable for current scale)
5. **pgmq for email** — durable delivery with retries instead of fire-and-forget
