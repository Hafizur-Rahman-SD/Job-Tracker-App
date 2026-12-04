# Product Requirements Document (PRD)
**Project:** CareerTrack / DreamTrack Unified Platform *(Working Title — evolved from `job-tracker` + `course-track`)*  
**Version:** 2.0.0-plan  
**Date:** 2026-12-04  
**Author:** Hafizur Rahman (with AI Architecture Review)

---

## 1. Executive Summary
Upgrade and merge two existing portfolio projects—**Job Tracker** (`c:\job-tracker-`) and **Course Track** (`D:\course-track`)—into **one unified, production-grade Full-Stack Career & Learning Management Platform** that runs **24/7 on $0/month free-tier infrastructure**.

Rather than rebuilding from scratch, this plan evolves the existing `React (Vite) + Node.js/Express + Supabase (PostgreSQL & Auth) + Framer Motion + Tailwind CSS` codebase into a recruiter-ready, lifetime-usable personal productivity suite with full **Role-Based Access Control (RBAC)** and an **Admin Control Center**.

---

## 2. Problem Statement
1. **Broken Legacy State:** The original `job-tracker` Supabase instance (`mupamhwzmkkdvvghhkvg.supabase.co`) is unreachable/paused, the Express backend (`server/`) is incomplete (empty `interviews` and `users` modules) and unused by the frontend, and Google OAuth is misconfigured.
2. **Fragmented Tools:** Job applications (`job-tracker`) and upskilling courses (`course-track`) live in separate repositories and databases, despite being part of the same job-hunting workflow.
3. **Portfolio Credibility:** Recruiters inspecting the repository need to see real full-stack engineering: a secure Express REST API, auth/RBAC middleware, clean database schema, activity logging, error handling, and live 24/7 availability.

---

## 3. Target Personas & Roles
| Role | Description | Key Capabilities |
| :--- | :--- | :--- |
| **User (`USER`)** | Job seeker / learner | Manage own Jobs (Kanban & Table), Interviews, Courses, View personal Analytics, Export CSV/PDF, Use AI Job Matcher |
| **Demo User (`DEMO`)** | Recruiter / Visitor | One-click login with pre-populated sample data; **Read-only** (or sandboxed) so visitors can explore every feature safely without creating an account |
| **Admin (`ADMIN`)** | Platform Owner | Full CRUD across users/content, view system & DB health, inspect user activity logs, block/unblock or remove users, manage global announcements/settings |

---

## 4. Core Modules & Scope

### Module A: Authentication & Security
- Email/Password Signup & Login + Password Reset (`/reset`).
- **Google OAuth 2.0** (one-click sign-in with proper `redirectTo` handling for localhost & Vercel).
- **One-Click Demo Login** for recruiters.
- Role-based route protection (`USER` vs `ADMIN`) and blocked-user enforcement.

### Module B: Job Application Tracker (from `job-tracker`)
- **Kanban Board (Drag & Drop):** `Wishlist` → `Applied` → `Screening` → `Interview` → `Offer` → `Rejected`.
- **Table View:** Search, multi-filter (status, company, date), inline/modal edit, delete.
- **Fields:** Title, Company, Position, Status, Salary Note, Source (LinkedIn/BDJobs/Referral), Apply Link, CV Version/Link (text/URL only—no heavy file uploads), Date Applied, Notes.
- **Interview Scheduler:** Linked to a Job; Date, Time, Meeting Link/Address, Interviewer Email, Round Type, Follow-up Reminder badge.

### Module C: Course & Learning Tracker (merged from `course-track`)
- **Course Cards & List:** Title, Platform (Coursera, Udemy, YouTube, etc.), Course URL, Certificate URL (link only), Status (`Planned`, `In-Progress`, `Completed`), Start/End Date, Notes, Progress %.
- **Skill Tagging:** Link courses to skills/goals for career readiness.

### Module D: Analytics, AI & Utilities
- **Unified Dashboard:** KPI cards + interactive charts (Applications over time, Conversion Funnel, Course completion rate).
- **AI Job Matcher (Optional via Free Gemini API):** Paste a Job Description → extracts title/company/skills and gives a match score + missing keywords.
- **Export:** Download Jobs or Courses as **CSV** or printable **PDF Summary**.
- **UI/UX:** Modern SaaS Sidebar layout, Dark/Light mode toggle, Framer Motion transitions, responsive mobile design.

### Module E: Admin Panel & System Monitoring
- **User Management:** List all users, view profile/stats, promote/demote role (`USER`/`ADMIN`), **Block / Unblock**, or **Delete** user.
- **Global Content Oversight:** View/moderate jobs, interviews, and courses across the system (CRUD with audit trail).
- **System & DB Health:** Live latency check for Express API + Supabase PostgreSQL, uptime status, table row counts.
- **Security & Activity Logs:** Audit trail of logins, failed auth attempts, role changes, blocks, and CRUD actions.

---

## 5. Non-Goals (Explicitly Out of Scope)
- **No Binary File Storage (PDF/Video uploads):** To keep Supabase free-tier storage/DB lightweight forever, CVs and Certificates are stored as URLs or version labels, not uploaded blobs.
- **No Paid Infrastructure:** Everything must run on free tiers (Vercel, Render/Koyeb, Supabase Free, UptimeRobot Free, Gemini Free).
