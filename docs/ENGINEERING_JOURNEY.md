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
