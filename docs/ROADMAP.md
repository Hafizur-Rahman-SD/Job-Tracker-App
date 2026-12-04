# Feature-by-Feature Development Roadmap
**Project:** CareerTrack / DreamTrack Unified Platform  
**Execution Style:** Incremental, feature-by-feature (no rushed big-bang rewrites).

---

## Phase 0: Security Hygiene & Repo Setup
- [ ] Remove `server/.env` and `web/.env` from Git tracking (`git rm --cached`), add root `.gitignore`, add `.env.example` templates.
- [ ] Create new Supabase project, run `docs/DB_SCHEMA.md` SQL + RLS policies, configure Google OAuth in Google Cloud + Supabase.
- [ ] Clean up duplicate routes in `web/src/App.jsx`.

## Phase 1: Backend Foundation, Auth, RBAC & Keep-Alive
- [ ] Configure `helmet`, `cors` (env-based), `express-rate-limit`, `zod` validation, and Swagger `/api-docs`.
- [ ] Upgrade `GET /health` with lightweight Supabase DB ping & latency measurement.
- [ ] Upgrade `requireAuth` (loads `profiles`, enforces `ACTIVE` status) + add `requireAdmin` + `demoGuard`.
- [ ] Implement `/api/users/me` and activity logger service.
- [ ] Frontend: Build `apiClient.js`, upgrade `AuthContext.jsx` (user + profile/role), fix Google OAuth `redirectTo`, add `/reset` password page, and add **One-Click Demo Login**.

## Phase 2: Job Tracker & Interview Scheduler (Through Express API)
- [ ] Align `jobsController.js` with standardized fields (`Wishlist`, `Applied`, `Screening`, `Interview`, `Offer`, `Rejected`, `salary_note`, `source`, `cv_version`, `follow_up_date`).
- [ ] Implement `interviewsController.js` & `interviewsRoutes.js` (currently empty).
- [ ] Frontend: Refactor `JobForm`, `JobList`, `InterviewForm`, `InterviewList` to call Express API instead of direct Supabase.
- [ ] Add **Kanban Board** (Drag & Drop) + **Table View** with search & filters + Follow-up reminder badges.

## Phase 3: Merge `course-track` (Learning Module)
- [ ] Implement `coursesController.js` & `coursesRoutes.js` in `server/`.
- [ ] Port `D:\course-track` UI into `web/src/pages/private/Courses.jsx` using unified Tailwind + Framer Motion styling (replacing MUI to keep bundle size small & consistent).
- [ ] Add course progress bar, status toggle, and certificate/course URL validation.

## Phase 4: Unified Dashboard, Analytics, Export & AI Matcher
- [ ] Build unified Dashboard with KPI cards + Recharts (Application trends, Funnel, Course progress).
- [ ] Add CSV Export for Jobs & Courses.
- [ ] Add optional **AI Job Matcher** (`/api/ai/analyze-job` via Google Gemini Free API).
- [ ] Add Dark/Light mode toggle & polished Sidebar `AppLayout`.

## Phase 5: Admin Panel & Security Center
- [ ] Implement `adminController.js` & `adminRoutes.js`:
  - User list, search, role change (`USER`/`ADMIN`), block/unblock, delete (with self-protection).
  - Global Jobs/Courses/Interviews moderation CRUD.
  - Live System & DB Health dashboard (`/api/admin/system-health`).
  - Activity & Security Logs viewer (`/api/admin/logs`).
- [ ] Build `web/src/pages/admin/*` UI with role-protected routes.

## Phase 6: Final QA, Rebrand & 24/7 Deployment
- [ ] Rebrand title/logo/README cleanly for CV & portfolio showcase.
- [ ] Deploy Backend to Render/Koyeb + Frontend to Vercel.
- [ ] Set up **UptimeRobot** 10-minute `/health` ping and verify 24/7 uptime + Google OAuth + Demo Login in production.
