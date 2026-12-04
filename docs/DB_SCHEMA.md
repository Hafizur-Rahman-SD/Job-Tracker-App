# Database Schema (Supabase PostgreSQL)
**Project:** CareerTrack / DreamTrack Unified Platform  
**Version:** 2.0.0-plan  
**Date:** 2026-12-04

---

## 1. Entity Relationship Overview
- `auth.users` (managed by Supabase Auth) **1 ── 1** `public.profiles`
- `public.profiles` **1 ── N** `public.jobs`
- `public.jobs` **1 ── N** `public.interviews` (cascade delete)
- `public.profiles` **1 ── N** `public.courses`
- `public.profiles` **1 ── N** `public.activity_logs`

---

## 2. SQL Migration Script (Initial Blueprint)

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PROFILES (Extends auth.users with RBAC & status)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN', 'DEMO')),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'BLOCKED')),
  last_active_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create profile when a new user signs up in Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.raw_user_meta_data->>'full_name', ''),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. JOBS
CREATE TABLE public.jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  position TEXT,
  status TEXT NOT NULL DEFAULT 'Applied'
    CHECK (status IN ('Wishlist', 'Applied', 'Screening', 'Interview', 'Offer', 'Rejected')),
  salary_note TEXT,
  source TEXT,          -- e.g., LinkedIn, BDJobs, Referral, Company Site
  cv_version TEXT,      -- e.g., "FullStack-v3" or Google Drive URL
  apply_link TEXT,
  date_applied DATE DEFAULT CURRENT_DATE,
  follow_up_date DATE,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. INTERVIEWS
CREATE TABLE public.interviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  time TEXT,
  round_type TEXT DEFAULT 'Technical', -- HR, Technical, System Design, Final
  address TEXT,                        -- Physical address or Zoom/Meet link
  email TEXT,                          -- Interviewer / HR email
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. COURSES (Merged from D:\course-track)
CREATE TABLE public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  platform TEXT NOT NULL,              -- Coursera, Udemy, YouTube, etc.
  course_url TEXT,
  certificate_url TEXT,
  status TEXT NOT NULL DEFAULT 'In-Progress'
    CHECK (status IN ('Planned', 'In-Progress', 'Completed')),
  progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  start_date DATE,
  end_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. ACTIVITY & SECURITY LOGS (For Admin Monitoring)
CREATE TABLE public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,                -- e.g., LOGIN, JOB_CREATE, USER_BLOCK, ROLE_CHANGE
  resource_type TEXT,                  -- e.g., job, interview, course, user, auth
  resource_id TEXT,
  severity TEXT NOT NULL DEFAULT 'INFO' CHECK (severity IN ('INFO', 'WARN', 'SECURITY')),
  ip_address TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- INDEXES for fast queries
CREATE INDEX idx_jobs_user_status ON public.jobs(user_id, status);
CREATE INDEX idx_interviews_user_date ON public.interviews(user_id, date);
CREATE INDEX idx_courses_user_status ON public.courses(user_id, status);
CREATE INDEX idx_logs_created_at ON public.activity_logs(created_at DESC);
CREATE INDEX idx_logs_user_id ON public.activity_logs(user_id);
```

---

## 3. Row Level Security (RLS) Policy Strategy
Even though the Express backend uses `SUPABASE_SERVICE_ROLE_KEY`, **RLS must be enabled on all tables** so that no client using the `anon` key can ever bypass the Express API to read or mutate another user's data.
- `profiles`: Users can `SELECT` their own profile; only `service_role` / `ADMIN` can update `role` or `status`.
- `jobs`, `interviews`, `courses`: Users can only `SELECT/INSERT/UPDATE/DELETE` rows where `auth.uid() = user_id`.
- `activity_logs`: No public `anon` access at all (`service_role` only).
