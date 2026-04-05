# Requirements — AI Goes to College: Learning Lab

## Product Vision

A curated, peer-reviewed repository where verified higher-education professionals discover, share, and contribute classroom-ready learning activities that integrate Generative AI tools.

---

## Functional Requirements

### FR-1: Authentication

| ID | Requirement | Priority |
|----|------------|----------|
| FR-1.1 | Users sign in via passwordless magic link (email OTP) | Must |
| FR-1.2 | New accounts are created automatically on first sign-in | Must |
| FR-1.3 | After first sign-in, users are redirected to onboarding to complete their profile | Must |
| FR-1.4 | Returning users with complete profiles are redirected to `/browse` or `/pending` based on role | Must |
| FR-1.5 | Sign-out is available from the navigation bar | Must |

### FR-2: Educator Onboarding

| ID | Requirement | Priority |
|----|------------|----------|
| FR-2.1 | Users must provide: full name, institution, academic role | Must |
| FR-2.2 | Optional: faculty profile or LinkedIn URL | Should |
| FR-2.3 | Graduate students must provide a justification of teaching responsibilities | Must |
| FR-2.4 | On submission, user is assigned `pending_approval` role and shown the pending page | Must |
| FR-2.5 | Supported roles: Faculty, Adjunct/Lecturer, Instructional Designer, Administrator, Graduate Student/TA, Other | Must |

### FR-3: Role Management

| ID | Requirement | Priority |
|----|------------|----------|
| FR-3.1 | Roles are stored in a dedicated `user_roles` table (never on profiles) | Must |
| FR-3.2 | Four roles: `pending_approval`, `verified_educator`, `moderator`, `rejected` | Must |
| FR-3.3 | Role checks use `has_role()` security-definer function to avoid RLS recursion | Must |
| FR-3.4 | Only moderators can change user roles | Must |

### FR-4: Activity Browsing

| ID | Requirement | Priority |
|----|------------|----------|
| FR-4.1 | Only published activities are shown | Must |
| FR-4.2 | Full-text search across title, description, author, AI tools, and tags | Must |
| FR-4.3 | Filter by: subject area, AI tool, difficulty level, category | Must |
| FR-4.4 | Results sorted by most recent first | Must |
| FR-4.5 | Access restricted to `verified_educator` and `moderator` roles | Must |

### FR-5: Activity Submission

| ID | Requirement | Priority |
|----|------------|----------|
| FR-5.1 | Verified educators can submit activities with full metadata | Must |
| FR-5.2 | Required fields: title, author/affiliation, subject area, grade level, difficulty, category, description, objectives, AI tools, instructions, materials, assessment methods | Must |
| FR-5.3 | Optional: file uploads (PDF, DOCX, images) and course name/level | Should |
| FR-5.4 | Submissions default to `pending` status | Must |
| FR-5.5 | Files stored in `activity-files` storage bucket | Must |

### FR-6: Moderation

| ID | Requirement | Priority |
|----|------------|----------|
| FR-6.1 | Moderator dashboard at `/admin` with user and activity queues | Must |
| FR-6.2 | Moderators can approve or deny pending user accounts | Must |
| FR-6.3 | Moderators can review, tag, publish, or reject submitted activities | Must |
| FR-6.4 | Dashboard restricted to `moderator` role only | Must |

### FR-7: Email

| ID | Requirement | Priority |
|----|------------|----------|
| FR-7.1 | Custom branded email templates for all auth email types | Must |
| FR-7.2 | Emails sent from `notify.aigoestocollege.com` domain | Must |
| FR-7.3 | Durable delivery via pgmq queue with retries and dead-letter routing | Must |

---

## Non-Functional Requirements

| ID | Requirement | Category |
|----|------------|----------|
| NFR-1 | All data access controlled by Row-Level Security (RLS) policies | Security |
| NFR-2 | Role checks use server-side `SECURITY DEFINER` functions, never client-side storage | Security |
| NFR-3 | Responsive design — usable on mobile and desktop | Usability |
| NFR-4 | Page load under 3 seconds on broadband connections | Performance |
| NFR-5 | Navy/gold academic color scheme with Inter font throughout | Design |
| NFR-6 | Support contact (craig@AIGoesToCollege.com) shown on all error states and key pages | Usability |

---

## Subject Areas

Computer Science, Business, Engineering, Humanities, Sciences, Social Sciences, Education, Health Sciences, Arts, Law, Other

## AI Tools

ChatGPT, Claude, Gemini, Copilot, Midjourney, DALL-E, Stable Diffusion, Perplexity, Other

## Grade Levels

Undergraduate (Introductory, Intermediate, Advanced), Graduate, Professional/Continuing Education

## Difficulty Levels

Beginner, Intermediate, Advanced

## Categories

Instructional Activity, Assessment
