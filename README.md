# TrackFlow v2.0 — Career, Interview & Learning OS

> **A unified Full-Stack platform combining a Kanban Job Application Tracker, Interview Scheduler, and Course Progress Tracker (`course-track`) with Role-Based Access Control (RBAC), Admin Monitoring, and 24/7 Free-Tier Uptime.**

---

## Live Deployment

| Service | Platform | Live URL |
| :--- | :--- | :--- |
| **Frontend App** | Vercel | [https://web-chi-taupe-98.vercel.app](https://web-chi-taupe-98.vercel.app) |
| **Backend REST API** | Render | [https://job-tracker-app-1pok.onrender.com/health](https://job-tracker-app-1pok.onrender.com/health) |
| **Database & Auth** | Supabase | PostgreSQL + Row Level Security (RLS) |
| **24/7 Keep-Alive** | UptimeRobot | Automated `/health` ping preventing sleep/pause |

> **Recruiter Quick Access:** Visit the live app and click **Launch Live Demo** (User view) or **Admin Demo** (Admin Control Center) for an instant, zero-signup walkthrough.

---

## System Flow & Architecture

```text
+-------------------------------------------------------------------+
|                   VERCEL (React 19 + Vite + Tailwind)             |
|  - Interactive Three.js 3D Hero & Recharts Analytics              |
|  - Bilingual UI (English / বাংলা) + Dark / Light Mode             |
|  - Supabase Auth (Email/Password, Google OAuth, Demo Isolation)   |
+---------------------------------+---------------------------------+
                                  | HTTPS + Bearer JWT
                                  v
+-------------------------------------------------------------------+
|               RENDER (Node.js + Express.js REST API)              |
|  - Helmet, Dynamic CORS, Rate Limiting, Zod Input Validation      |
|  - Middleware: requireAuth -> demoGuard -> requireAdmin           |
|  - SOLID / OOP: BaseRepository, Strategy AI Service, O(N) Map     |
+---------------------------------+---------------------------------+
                                  | Service Role (Server-side only)
                                  v
+-------------------------------------------------------------------+
|            SUPABASE (PostgreSQL + RLS + Auto Triggers)            |
|  Tables: profiles | jobs | interviews | courses | activity_logs   |
+-------------------------------------------------------------------+
```

---

## Core Features

### 1. Job Application Pipeline (Kanban + Table)
- **6-Stage Drag & Drop Kanban:** `Wishlist` → `Applied` → `Screening` → `Interview` → `Offer` → `Rejected`.
- **Table View & Filters:** Search by title/company, filter by stage, track `salary_note`, `source`, `cv_version`, and `follow_up_date` reminder badges.
- **Branded CSV Export:** Downloads clean CSV reports with TrackFlow attribution and timestamp.
- **AI Job Matcher:** Analyzes job descriptions against your stack via **Google Gemini API** (Strategy Pattern with deterministic `Set`-based local fallback).

### 2. Interview Scheduler
- Link interviews (`HR`, `Technical`, `System Design`, `Final`) directly to job cards with date, time, meeting link/address, and interviewer email.

### 3. Course Track (Merged from `course-track`)
- Track online courses across platforms (`Coursera`, `Udemy`, `Frontend Masters`, `YouTube`), completion percentages (`0–100%`), certificate URLs, and study notes.

### 4. Admin Control Center (`/admin`)
- **System & DB Health:** Live Express uptime, memory usage, and Supabase PostgreSQL latency (`ms`).
- **User & RBAC Management:** Search accounts, switch roles (`USER` / `DEMO` / `ADMIN`), block/unblock users (enforced at JWT middleware), and delete accounts with strict self-protection.
- **Global Content Moderation & Security Logs:** Inspect/moderate jobs and courses across users and audit `INFO` / `WARN` / `SECURITY` events.

---

## Engineering Highlights (SOLID, OOP, DSA & Testing)

- **Repository Pattern (OOP + DRY + DIP):** [`BaseRepository.js`](server/repositories/BaseRepository.js) encapsulates user-scoped CRUD inherited by `JobRepository`, `InterviewRepository`, and `CourseRepository`.
- **Strategy Pattern:** [`AiMatcherService.js`](server/services/AiMatcherService.js) swaps cleanly between `GeminiMatcherStrategy` and `LocalKeywordStrategy`.
- **Linear-Time Analytics (`O(N)`):** [`AnalyticsService.js`](server/services/AnalyticsService.js) computes stage distributions, response rates, and course progress in a single `Map` pass.
- **Defense-in-Depth Security:** Zero `.env` secrets in Git, strict `http://`/`https://` URL validation (XSS prevention), IDOR ownership checks, and PostgreSQL RLS.
- **Automated Testing (`10/10 Passing`):** Native `node --test` suite covering both [Unit Tests](server/tests/unit/services.test.js) and [Integration Tests](server/tests/integration/api.test.js).

---

## Project Documentation (`docs/`)
- [Product Requirements Document (PRD)](docs/PRD.md)
- [Software Requirements Specification (SRS)](docs/SRS.md)
- [System Architecture & 24/7 Plan](docs/ARCHITECTURE.md)
- [Database Schema & RLS Policies](docs/DB_SCHEMA.md)
- [Red-Team Security Audit](docs/RED_TEAM_AUDIT.md)
- [Engineering Journey & Debugging Log](docs/ENGINEERING_JOURNEY.md)

---

## Local Development Setup

### 1. Database (Supabase)
Run [`supabase/schema.sql`](supabase/schema.sql) once in the Supabase **SQL Editor**, then optionally promote your account to `ADMIN` using [`supabase/seed_demo.sql`](supabase/seed_demo.sql).

### 2. Backend (`server/`)
```bash
cd server
cp .env.example .env
npm install
npm test      # Runs Unit & Integration tests
npm run dev   # Starts Express API on http://localhost:5000
```

### 3. Frontend (`web/`)
```bash
cd web
cp .env.example .env
npm install
npm run dev   # Starts Vite app on http://localhost:5173
```

---

## Developer & Contact
**Hafizur Rahman** — Full-Stack Developer  
- GitHub: [github.com/Hafizur-Rahman-SD](https://github.com/Hafizur-Rahman-SD)  
- Phone: `+880 1605 135 004`
