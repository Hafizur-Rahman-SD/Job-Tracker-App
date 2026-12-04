# TrackFlow — Unified Career, Interview & Course OS

**TrackFlow** unifies a Kanban Job Application Tracker, Interview Scheduler, and Course Progress Tracker (`course-track`) into a single production-ready Full-Stack platform with **Role-Based Access Control (RBAC)** and an **Admin Control Center**.

---

## Tech Stack
- **Frontend:** React 19 (Vite), Tailwind CSS, Framer Motion, Three.js, Recharts, Lucide React
- **Backend:** Node.js, Express.js, Helmet, Express Rate Limit, Zod Validation
- **Database & Auth:** Supabase (PostgreSQL with Row Level Security + Email/Password & Google OAuth 2.0)
- **Deployment:** Vercel (Frontend) + Render / Koyeb (Backend) + UptimeRobot (10-min `/health` keep-alive)

---

## Key Features
- **Kanban Job Pipeline & Table View:** Drag-and-drop stages (`Wishlist`, `Applied`, `Screening`, `Interview`, `Offer`, `Rejected`), salary notes, CV version tags, search/filters, and branded CSV export.
- **Interview Scheduler:** Link interview rounds (`HR`, `Technical`, `System Design`, `Final`) directly to job applications.
- **Course Track Module:** Track online courses, completion percentages, certificates, and study notes.
- **AI Job Description Matcher:** Score skill alignment using Google Gemini Free API (with deterministic local fallback).
- **One-Click Demo Access:** Instant **Demo User** and **Demo Admin** preview modes for recruiters.
- **Admin Control Center:** Real-time Express & Supabase DB latency monitoring, user role management (`USER` / `DEMO` / `ADMIN`), account block/unblock, and security/activity audit logs.
- **Bilingual & Theme Support:** English / বাংলা toggle and Dark / Light mode.

---

## Local Setup

### 1. Database (Supabase)
1. Create a free Supabase project.
2. Open **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql).
3. *(Optional)* Enable **Google OAuth** under *Authentication → Providers → Google* and add `http://localhost:5173/dashboard` to *Redirect URLs*.

### 2. Backend (`server/`)
```bash
cd server
cp .env.example .env   # Fill in SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
npm install
npm run dev
```

### 3. Frontend (`web/`)
```bash
cd web
cp .env.example .env   # Fill in VITE_API_URL, VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

---

## Free 24/7 Deployment Guide
1. **Backend (Render / Koyeb):** Deploy `server/` with Root Directory `server`, Build `npm install`, Start `npm start`, and set `CORS_ORIGINS` to your Vercel URL.
2. **Frontend (Vercel):** Deploy `web/` with Root Directory `web`, Framework `Vite`, and set `VITE_API_URL` to your Render/Koyeb backend URL.
3. **24/7 Keep-Alive (UptimeRobot):** Create a free HTTP monitor pinging `https://<your-backend-url>/health` every **10 minutes**—this keeps both the Express server warm and Supabase active so neither pauses.
