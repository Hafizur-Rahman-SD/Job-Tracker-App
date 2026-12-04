# Devil's Advocate & Red-Team Security/Reliability Audit
**Project:** CareerTrack / DreamTrack Unified Platform  
**Date:** 2026-12-04

Before writing a single line of new code, here is what could go wrong—and the exact engineering guardrails we will enforce from Day 1.

---

## 1. Critical Security Risks & Mitigations

| # | Threat / Vulnerability | Impact | Guardrail / Fix |
| :--- | :--- | :--- | :--- |
| **1** | **`.env` files tracked in Git** (`server/.env` & `web/.env` are currently tracked!) | `SUPABASE_SERVICE_ROLE_KEY` leak gives full DB admin access to anyone who clones the repo | Immediately `git rm --cached server/.env web/.env`, add `.env` to root `.gitignore`, create `.env.example`, and **rotate/use a fresh Supabase project**. |
| **2** | **`service_role` bypasses Supabase RLS** | A buggy Express controller forgetting `.eq('user_id', req.user.id)` would leak other users' data (IDOR) | Every non-admin controller query MUST explicitly scope by `req.user.id` AND verify record ownership before update/delete. |
| **3** | **Blocked user still holds a valid JWT** | Supabase JWTs stay valid until expiry (1 hr) even after Admin blocks a user | `requireAuth` middleware will query `profiles` (with short in-memory cache or fast PK lookup) and reject `status === 'BLOCKED'` with `403 Forbidden`. |
| **4** | **Admin self-lockout** | Admin accidentally blocks or deletes themselves, locking out the entire platform | `adminController` must forbid changing `role` or `status` or deleting when `targetUserId === req.user.id`. |
| **5** | **Demo User Abuse / Vandalism** | Recruiters or bots using the public Demo Login could delete all demo jobs/courses or spam DB | Tag the demo account with `role = 'DEMO'`. `demoGuard` middleware blocks `POST/PUT/DELETE` (returns friendly `403: Demo mode is read-only`) OR resets demo data cleanly. |
| **6** | **XSS via `apply_link`, `course_url`, `certificate_url`** | Malicious user saves `javascript:alert(1)` as a URL and Admin/User clicks it | Zod validator on backend + sanitizer on frontend strictly allow only `http://` and `https://` protocols. |
| **7** | **CORS Misconfiguration** | Hardcoded `localhost:5173` breaks production; `*` with `credentials: true` is insecure | Load allowed origins from `CORS_ORIGINS` env var (exact Vercel production domain + `http://localhost:5173`). |
| **8** | **API / AI Quota Abuse** | Bots spam `/api/ai/analyze-job` or `/api/jobs`, exhausting free Gemini/Supabase quotas | Apply `express-rate-limit` (e.g., 100 req/15min general, 10 req/hour for AI endpoint) + `helmet()`. |

---

## 2. Free-Tier 24/7 Reliability Risks & Mitigations

| # | Failure Mode | Why It Happens | Guardrail / Fix |
| :--- | :--- | :--- | :--- |
| **1** | **Supabase 7-Day Pause** | Free tier pauses DB if no activity for 7 days | `/health` endpoint runs a tiny `HEAD` count query on `profiles`. UptimeRobot pings `/health` every 10 mins → DB never sleeps. |
| **2** | **Render/Koyeb 15-Min Spin-down** | Free web services sleep without HTTP traffic | UptimeRobot 10-min ping keeps the Node process warm 24/7. |
| **3** | **Render Free 750 Hours/Month Limit** | 1 service × 24h × 31d = 744 hours (fits in 750h!) | Run **only 1** backend service on Render/Koyeb so 750 free hours cover 100% of the month. |
| **4** | **Google OAuth Redirect Mismatch** | OAuth works on localhost but fails on Vercel (or vice versa) | Pass `redirectTo: `${window.location.origin}/dashboard`` dynamically and whitelist both localhost and Vercel URLs in Supabase Auth & Google Cloud Console. |
| **5** | **DB Bloat on 500MB Free Limit** | Storing PDFs or unbounded activity logs fills 500MB | Store zero binary files; cap `activity_logs` retention (e.g., Admin can prune logs older than 90 days) and paginate all Admin queries. |
