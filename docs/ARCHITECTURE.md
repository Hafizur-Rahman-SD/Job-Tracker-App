# System Architecture & 24/7 Free Deployment Plan
**Project:** CareerTrack / DreamTrack Unified Platform  
**Version:** 2.0.0-plan  
**Date:** 2026-12-04

---

## 1. High-Level Architecture

```
+-------------------------------------------------------------------+
|                        USER / ADMIN / DEMO                        |
+---------------------------------+---------------------------------+
                                  | HTTPS
                                  v
+-------------------------------------------------------------------+
|                  FRONTEND (Vercel - Free Tier)                    |
|  React 19 + Vite + Tailwind CSS + Framer Motion + Recharts        |
|  - Supabase Auth Client (Login / Signup / Google OAuth / Token)   |
|  - Axios / Fetch API Client -> sends `Authorization: Bearer JWT`  |
+---------------------------------+---------------------------------+
                                  | HTTPS REST API (/api/*)
                                  v
+-------------------------------------------------------------------+
|             BACKEND API (Render / Koyeb - Free Tier)              |
|  Node.js + Express.js                                             |
|  - Helmet, CORS, Rate Limiter, Morgan/Logger                      |
|  - Middlewares: requireAuth -> checkUserStatus -> requireAdmin    |
|  - Zod Validation + Controllers + Activity Logger                 |
|  - Swagger UI (/api-docs)                                         |
|  - Keep-Alive Health Check (/health)                              |
+---------------------------------+---------------------------------+
                                  | Service Role (Server-side only)
                                  v
+-------------------------------------------------------------------+
|                 SUPABASE (Free Tier - Always Awake)               |
|  - Supabase Auth (Email/Pass + Google OAuth)                      |
|  - PostgreSQL DB (profiles, jobs, interviews, courses, logs)      |
|  - Row Level Security (RLS) enabled on all tables                 |
+-------------------------------------------------------------------+

+-------------------------------------------------------------------+
|              UPTIMEROBOT (Free Tier - 24/7 Keep-Alive)            |
|  Pings `GET https://<backend-url>/health` every 10 minutes        |
|  -> Prevents Render/Koyeb sleep AND prevents Supabase 7-day pause |
+-------------------------------------------------------------------+
```

---

## 2. Backend Folder Structure (`server/`)
Evolving the existing `server/` directory cleanly:

```
server/
├── server.js                 # App entry, middleware, Swagger, health, routes
├── db.js                     # supabaseAdmin (service_role) + supabaseAnon
├── middleware/
│   ├── auth.js               # requireAuth (verifies JWT, loads profile, blocks BLOCKED users)
│   ├── admin.js              # requireAdmin (checks profile.role === 'ADMIN')
│   ├── demoGuard.js          # Blocks destructive writes for DEMO account (optional/configurable)
│   ├── validate.js           # Zod schema validation middleware
│   └── rateLimit.js          # Global & AI/Auth rate limiters
├── routes/
│   ├── healthRoutes.js       # GET /health (pings Supabase lightly)
│   ├── jobsRoutes.js         # /api/jobs
│   ├── interviewsRoutes.js   # /api/interviews
│   ├── coursesRoutes.js      # /api/courses (merged from course-track)
│   ├── usersRoutes.js        # /api/users/me (profile, stats)
│   ├── aiRoutes.js           # /api/ai/analyze-job
│   └── adminRoutes.js        # /api/admin/* (users, logs, system-health, global CRUD)
├── controllers/
│   ├── jobsController.js
│   ├── interviewsController.js
│   ├── coursesController.js
│   ├── usersController.js
│   ├── aiController.js
│   └── adminController.js
├── services/
│   ├── activityLogger.js     # Writes to activity_logs table asynchronously
│   └── geminiService.js      # Optional Gemini Free API wrapper
└── validators/
    └── schemas.js            # Zod schemas for jobs, interviews, courses, admin actions
```

---

## 3. Frontend Folder Structure (`web/`)
Evolving the existing `web/` directory cleanly:

```
web/src/
├── lib/
│   ├── supabaseClient.js     # Auth only (signIn, signOut, OAuth, session)
│   └── apiClient.js          # Fetch/Axios wrapper attaching Bearer token + handling 401/403
├── context/
│   ├── AuthContext.jsx       # User + Profile (role, status) + Demo login helper
│   └── ThemeContext.jsx      # Dark/Light mode state
├── layouts/
│   ├── PublicLayout.jsx      # Navbar + Footer for Home, About, Login, Signup, Reset
│   └── AppLayout.jsx         # Modern SaaS Sidebar + Topbar for Private & Admin pages
├── pages/
│   ├── public/               # Home, About, Login, Signup, ResetPassword
│   ├── private/              # Dashboard, Jobs (Kanban + Table), Interviews, Courses, Profile
│   └── admin/                # AdminOverview, AdminUsers, AdminLogs, AdminSystemHealth
└── components/
    ├── jobs/                 # KanbanBoard, JobTable, JobModal, AiMatcherModal
    ├── courses/              # CourseGrid, CourseModal
    ├── interviews/           # InterviewList, InterviewModal
    └── charts/               # ApplicationTrendsChart, StatusFunnelChart
```

---

## 4. 24/7 Free-Tier Keep-Alive Strategy
1. **Why servers sleep:** Render Free Web Services spin down after **15 minutes** of no inbound HTTP traffic; Supabase Free projects pause after **7 days** of no DB activity.
2. **Solution:**
   - Expose `GET /health` in `server.js`.
   - Inside `/health`, run a fast, minimal Supabase query (`supabaseAdmin.from('profiles').select('id', { count: 'exact', head: true })`) and return `{ ok: true, db: 'connected', uptime: process.uptime(), latencyMs }`.
   - Configure **UptimeRobot** (free plan: 50 monitors, 5-min or 10-min intervals) to hit `https://<your-api>/health` every **10 minutes**.
   - Result: Express stays warm (`<500ms` response) AND Supabase receives a DB query every 10 minutes (never pauses!).
