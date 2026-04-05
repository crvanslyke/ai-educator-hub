
# AI Goes to College: Learning Lab

## Overview
A gated-community web app where verified higher-education professionals share and discover AI-powered learning activities and assessments. Navy/white/gold academic theme, minimal professional aesthetic.

## Pages & Features

### 1. Public Landing Page
- Clean hero with headline, value proposition, and "Request Access" CTA
- Brief sections: What is it, Who it's for, How it works
- Footer with `craig@AIGoesToCollege.com` support link
- Navy/white/gold color scheme, professional typography

### 2. Authentication (Passwordless)
- Magic link / OTP email-based auth only (no passwords)
- New signups fill out onboarding form: Name, Email, Institution, Role (dropdown), Profile URL
- Conditional field: if "Graduate Student/TA" selected → required text area for teaching responsibilities
- New users default to `pending_approval` role

### 3. Waiting Room (Pending Users)
- Static screen shown to `pending_approval` users after login
- Message: account under review, contact email for questions
- No access to the database

### 4. Main Browse & Search View (Verified Users)
- Top filter bar: Subject Area, AI Tool, Difficulty, Category
- Global search bar querying across all published activity fields
- List view with summary rows (Title, Author, AI Tool, Subject, Difficulty tags)
- Click to open full Activity Detail page

### 5. Activity Detail Page
- Clean layout displaying all submitted fields
- File download links for attachments
- Shareable URL (auth-gated)

### 6. Activity Submission Form
- All specified fields: Title, Author, Subject Area, Course, Grade Level, Difficulty, Category (multi-select), Description, Learning Objectives, AI Tools (multi-select tags), Detailed Instructions (rich text), Materials, Assessment Methods, File Uploads
- Auto-associates with submitter's profile
- Submits as "Pending" status for moderator review

### 7. Moderator Dashboard (Admin Route)
- **User Management Queue**: List of pending users with Name, Email, Institution, Role tag, grad student justification. Approve/Deny buttons
- **Activity Submission Queue**: List of pending activities. Click to view/edit all fields, manage tags. Publish/Reject buttons
- Approval triggers welcome email

## Database Schema
- `profiles` table (linked to auth.users): name, email, institution, role_dropdown, profile_url, grad_student_justification
- `user_roles` table: user_id, role (pending_approval, verified_educator, moderator, rejected)
- `activities` table: all form fields, status (pending/published/rejected), submitter_id, timestamps
- `activity_files` storage bucket for uploads
- RLS policies gating all data access to verified roles

## Design
- **Colors**: Navy primary (#1B2A4A), white background, gold accents (#C9A227), light gray surfaces
- **Typography**: Clean sans-serif (Inter)
- **Style**: Minimal, professional, academic aesthetic
- Global footer on every page with support email link
