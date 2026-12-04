# Supabase Database Setup Guide (`feat/v2-database`)

1. Open your Supabase Dashboard → **SQL Editor** → **New Query**.
2. Paste the full contents of [`schema.sql`](schema.sql) and click **Run**.
3. Verify under **Table Editor** that these 5 tables exist:
   - `profiles`
   - `jobs`
   - `interviews`
   - `courses`
   - `activity_logs`
4. *(Optional)* After signing up with your own email, promote yourself to `ADMIN` using [`seed_demo.sql`](seed_demo.sql):
   ```sql
   UPDATE public.profiles SET role = 'ADMIN' WHERE email = 'your-email@example.com';
   ```
5. Under **Authentication → URL Configuration**, add:
   - `http://localhost:5173/dashboard`
   - Your production Vercel URL (once deployed)
