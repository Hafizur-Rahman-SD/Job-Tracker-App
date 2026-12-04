-- ============================================================
-- Optional Demo Seed Helper (Run AFTER creating a demo user in Supabase Auth)
-- Replace 'DEMO_USER_UUID_HERE' with the UUID from auth.users
-- ============================================================

-- Example: Promote your own account to ADMIN:
-- UPDATE public.profiles SET role = 'ADMIN' WHERE email = 'your-email@example.com';

-- Example: Tag a public demo account as DEMO (read-only writes):
-- UPDATE public.profiles SET role = 'DEMO' WHERE email = 'demo@trackflow.dev';
