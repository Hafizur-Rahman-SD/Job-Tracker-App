# Software Requirements Specification (SRS)
**Project:** CareerTrack / DreamTrack Unified Platform  
**Version:** 2.0.0-plan  
**Date:** 2026-12-04

---

## 1. Functional Requirements

### 1.1 Authentication & User Management (`FR-AUTH`)
- **FR-AUTH-01:** Users can register with Name, Email, and Password via Supabase Auth; a `profiles` row is automatically created with default role `USER` and status `ACTIVE`.
- **FR-AUTH-02:** Users can sign in via Email/Password or Google OAuth 2.0.
- **FR-AUTH-03:** Users can request a password reset email and set a new password at `/reset`.
- **FR-AUTH-04:** Visitors can click **"Demo Login"** on `/login` to sign into a pre-seeded demo account with read-only (or non-destructive) access.
- **FR-AUTH-05:** Blocked users (`status = 'BLOCKED'`) are rejected at the API middleware level (`403 Forbidden`) even if they hold a valid JWT.

### 1.2 Job Applications (`FR-JOB`)
- **FR-JOB-01:** Authenticated users can Create, Read, Update, and Delete (CRUD) their own jobs via `/api/jobs`.
- **FR-JOB-02:** Users can switch between **Kanban Board** (drag-and-drop stage updates) and **Table View** (search, filter by status, sort by date).
- **FR-JOB-03:** Status enum is standardized: `Wishlist`, `Applied`, `Screening`, `Interview`, `Offer`, `Rejected`.
- **FR-JOB-04:** Users can record `salary_note`, `source`, `cv_version`, `apply_link`, `date_applied`, `follow_up_date`, and `note`.

### 1.3 Interviews (`FR-INT`)
- **FR-INT-01:** Users can CRUD interviews linked to a specific `job_id` via `/api/interviews`.
- **FR-INT-02:** Interviews include `date`, `time`, `round_type` (HR/Tech/Final), `meeting_link_or_address`, `interviewer_email`, and `notes`.
- **FR-INT-03:** Upcoming interviews appear sorted chronologically on the Dashboard and Interviews page.

### 1.4 Courses / DreamTrack (`FR-COURSE`)
- **FR-COURSE-01:** Users can CRUD courses via `/api/courses`.
- **FR-COURSE-02:** Courses include `title`, `platform`, `course_url`, `certificate_url`, `status` (`Planned`, `In-Progress`, `Completed`), `progress_percent` (0–100), `start_date`, `end_date`, and `notes`.
- **FR-COURSE-03:** Quick status toggle and progress bar update directly from the course card.

### 1.5 Analytics, AI & Export (`FR-UTIL`)
- **FR-UTIL-01:** `/api/analytics/summary` returns aggregated counts, weekly application trends, response rate, and course completion stats for the logged-in user.
- **FR-UTIL-02:** `/api/ai/analyze-job` (rate-limited) accepts raw job description text and returns structured JSON (title, company, key skills, match tips) using Google Gemini Free API.
- **FR-UTIL-03:** Users can export their Jobs or Courses list to **CSV** client-side.

### 1.6 Admin Panel (`FR-ADMIN`)
- **FR-ADMIN-01:** All `/api/admin/*` endpoints require `role === 'ADMIN'`.
- **FR-ADMIN-02:** Admin can list/search all users, view their job/course counts and last active time, change `role` (`USER`/`ADMIN`), toggle `status` (`ACTIVE`/`BLOCKED`), or delete a user (excluding self-deletion/self-demotion).
- **FR-ADMIN-03:** Admin can view/edit/delete any job, interview, or course if needed for moderation/support.
- **FR-ADMIN-04:** Admin can view **Activity & Security Logs** (`GET /api/admin/logs`) filtered by user, action, or severity.
- **FR-ADMIN-05:** Admin can view live **System Health** (`GET /api/admin/system-health`): API uptime, memory usage, Node version, Supabase DB latency (`ms`), and total table counts.

---

## 2. Non-Functional Requirements

### 2.1 Availability (24/7 Free-Tier)
- **NFR-AVAIL-01:** `GET /health` must respond in `< 500ms` (when warm) and execute a lightweight `SELECT id FROM profiles LIMIT 1` (or `HEAD` count) on Supabase so both the Node server and Supabase remain active when pinged every **10 minutes** by UptimeRobot.

### 2.2 Security
- **NFR-SEC-01:** Zero secrets committed to Git (`.env` removed from tracking and keys rotated).
- **NFR-SEC-02:** Strict CORS allowlist (`FRONTEND_URL` env var + `localhost:5173`).
- **NFR-SEC-03:** Helmet security headers, Express rate limiting (`express-rate-limit`), and strict URL validation (`http://` or `https://` only—reject `javascript:` URIs).
- **NFR-SEC-04:** Input validation on all `POST`/`PUT`/`PATCH` routes using **Zod**.
- **NFR-SEC-05:** Supabase Row Level Security (RLS) enabled on all tables as defense-in-depth, even though Express uses `service_role` after verifying user JWT + ownership.

### 2.3 Performance & UX
- **NFR-UX-01:** Responsive layout (Mobile, Tablet, Desktop) with Sidebar navigation and Dark/Light mode.
- **NFR-UX-02:** API responses paginated or bounded for Admin tables (`limit`/`offset`).
- **NFR-DOC-01:** Interactive API documentation available at `/api-docs` (Swagger/OpenAPI).
