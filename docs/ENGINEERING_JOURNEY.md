# TrackFlow v2.0 — Engineering Journey & System Design Log

This document records the architectural evolution of **TrackFlow** (upgraded and unified from `job-tracker` + `course-track`) for technical interviews and portfolio review.

---

## 1. Git Branching & Version Control Strategy
- `main` — Stable, production-ready branch.
- `feat/v2-database` — PostgreSQL schema, RLS policies, indexes, triggers, and engineering documentation.
- `feat/v2-backend` — SOLID-refactored Express REST API, OOP Repository layer, Strategy pattern AI service, Unit & Integration tests.
- `feat/v2-frontend` — React 19 + Vite + Three.js 3D hero, Kanban pipeline, Course Track merge, Admin UI, and Vercel SPA config.

---

## 2. System Design & Architecture Decisions
- **Why Unified Monorepo (`web/` + `server/` + `supabase/`)?**
  - Single source of truth for CV/portfolio presentation, shared docs, and synchronized releases.
- **Why Express.js Middleware + Supabase RLS (Defense-in-Depth)?**
  - All client mutations flow through Express (`requireAuth` → `demoGuard` → `requireAdmin` → `Zod` validation) while PostgreSQL RLS blocks unauthorized direct `anon` access.
- **Why 24/7 Free-Tier Keep-Alive?**
  - `GET /health` executes a lightweight `HEAD` count on `profiles`. An external 10-minute ping keeps Render/Koyeb warm and prevents Supabase Free Tier from pausing after 7 days of inactivity.

---

## 3. SOLID Principles, OOP & Design Patterns Applied
- **Single Responsibility (SRP):** Controllers handle HTTP only; Services handle business logic/algorithms; Repositories handle DB persistence.
- **Open/Closed & Strategy Pattern:** `AiMatcherService` delegates to `GeminiMatcherStrategy` or `LocalKeywordStrategy` interchangeably.
- **Liskov Substitution & DRY (OOP):** `BaseRepository` encapsulates user-scoped CRUD (`findAllByUser`, `findByIdForUser`, `createForUser`, `updateForUser`, `deleteForUser`) inherited by `JobRepository`, `InterviewRepository`, and `CourseRepository`.
- **Dependency Inversion (DIP):** Services accept injected repository/client abstractions, making Unit Testing fast and deterministic without live network calls.

---

## 4. DSA & Algorithmic Complexity
- **Pipeline Funnel & Analytics (`O(N)`):** Single-pass `Map` aggregation computes stage distributions, response rates, and course completion metrics in linear time.
- **AI Keyword Matcher (`O(M + K)`):** Normalizes job description tokens into a `Set` for `O(1)` skill lookup.

---

## 5. Testing Strategy
- **Unit Tests (`server/tests/unit/`):** Validators, `AiMatcherService` strategies, `AnalyticsService` `O(N)` calculations, and RBAC/Demo middleware.
- **Integration Tests (`server/tests/integration/`):** Real Express HTTP route testing for `/health`, `401` auth guard, `403` demo/admin guards, and `400` Zod validation.

---

## 6. Production Deployment, Debugging & 24/7 Keep-Alive Log
1. **Git Hygiene Fix (`c5996cd`):**
   - *Issue:* Render deploy failed with `Error: Cannot find module './debug'` because 1,484 legacy `server/node_modules/` files were tracked in Git, causing `npm install` to skip clean installation.
   - *Fix:* Force-untracked `server/node_modules` (`git rm -r -f --cached`), enabling clean Render builds.
2. **Demo Data Isolation & CORS Fix (`9f9e8f0`):**
   - *Issue:* New users briefly saw demo data when `DataContext` initialized with `INITIAL_DEMO_*` and local Vite ran on port `5174` while `CORS_ORIGINS` only allowed `5173`.
   - *Fix:* Initialized all user state as `[]`, isolated `INITIAL_DEMO_*` strictly to `isDemo === true`, computed real user Dashboard trends dynamically, and allowed multi-origin CORS.
3. **Vercel Monorepo & SPA Routing:**
   - Configured Vercel Root Directory to `web/` and added `web/vercel.json` SPA rewrites so client routes (`/dashboard`, `/jobs`, `/courses`, `/admin`) never 404 on refresh.
4. **24/7 Free-Tier Uptime:**
   - Frontend: Vercel (`https://web-chi-taupe-98.vercel.app`)
   - Backend: Render (`https://job-tracker-app-1pok.onrender.com`)
   - Database: Supabase PostgreSQL (`https://vhkmmbgofnywuaymdifp.supabase.co`)
   - Keep-Alive: UptimeRobot pings `GET /health` (which runs a lightweight `HEAD` count on `profiles`) every 5–10 minutes so neither Render (15-min idle sleep) nor Supabase (7-day inactivity pause) goes down.

---

## 7. Key Interview & CV Talking Points
- **Full-Stack Merge:** Consolidated two separate apps (`job-tracker` + `course-track`) into one monorepo with unified RBAC and PostgreSQL schema.
- **Security First:** Zero `.env` secrets in Git, Zod URL sanitization (`http`/`https` only), `service_role` isolated to Express, PostgreSQL RLS, `BLOCKED` user enforcement in JWT middleware, and Admin self-deletion protection.
- **Engineering Craft:** SOLID Repository + Strategy patterns, `O(N)` Map analytics, 10/10 passing Unit & Integration tests, and interactive Three.js 3D + Recharts UI.

