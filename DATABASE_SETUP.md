# Database Setup Guide

## CRITICAL: Database Tables Missing

The errors you're seeing indicate that the database tables haven't been created in your Supabase project yet. You need to apply the database schema before the application can work.

## Error Messages You're Seeing

```
Error fetching events: Could not find the table 'public.events' in the schema cache
Error fetching donations: Could not find the table 'public.giving' in the schema cache
```

This means the tables don't exist yet.

## Step-by-Step Database Setup

### 1. Open Supabase SQL Editor

1. Go to your Supabase project dashboard: https://app.supabase.com
2. Select your project: **xcbrpksietgrzlkmhgut** (based on your error)
3. Click on **SQL Editor** in the left sidebar
4. Click **New Query** button

### 2. Apply the Main Database Schema

1. Open the file `database-schema.sql` in your project
2. Copy **ALL** the content (all 421 lines)
3. Paste it into the SQL Editor
4. Click **Run** button (or press Ctrl+Enter)

**Important**: The script will create:
- ✅ Tables: branches, profiles, attendance, events, giving, members, follow_ups, visitors, etc.
- ✅ RLS policies (Row Level Security)
- ✅ Indexes for better performance
- ✅ Functions and triggers

### 3. Verify Tables Were Created

Run this query to check if tables exist:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

You should see these tables:
- attendance
- branches
- communications
- events
- family_connections
- follow_ups
- giving
- member_ministries
- member_skills
- members
- ministries
- profiles
- spiritual_milestones
- visitors

### 4. Apply the Dashboard RLS Patch

After the main schema is applied, run the RLS patch:

1. Open `database-rls-patch.sql`
2. Copy all content
3. Paste into SQL Editor
4. Click **Run**

This adds policies that allow authenticated users to view dashboard statistics.

### 5. Create a Test Admin User

After tables are created, you need to set up at least one admin user:

```sql
-- First, sign up through the app or run this to find your user ID
SELECT id, email FROM auth.users;

-- Then update a user to be ADMIN
-- Replace 'YOUR-USER-ID-HERE' with the actual UUID from above
UPDATE profiles 
SET role = 'ADMIN' 
WHERE id = 'YOUR-USER-ID-HERE';
```

### 6. Add Sample Data (Optional)

To test the dashboard with some data:

```sql
-- Get your user ID first
SELECT id FROM auth.users LIMIT 1;

-- Insert sample data (replace 'YOUR-USER-ID' with actual ID)
INSERT INTO attendance (user_id, service_date, service_type, status)
VALUES 
  ('YOUR-USER-ID', CURRENT_DATE, 'SUNDAY_SERVICE', 'PRESENT'),
  ('YOUR-USER-ID', CURRENT_DATE - 1, 'WEDNESDAY_PRAYER', 'PRESENT'),
  ('YOUR-USER-ID', CURRENT_DATE - 7, 'SUNDAY_SERVICE', 'PRESENT');

INSERT INTO events (title, description, event_date, event_type, created_by)
VALUES 
  ('Sunday Service', 'Weekly Sunday worship', CURRENT_DATE + 7, 'SERVICE', 'YOUR-USER-ID'),
  ('Bible Study', 'Midweek Bible study', CURRENT_DATE + 3, 'MEETING', 'YOUR-USER-ID');

INSERT INTO giving (user_id, amount, giving_type, payment_method, transaction_date)
VALUES 
  ('YOUR-USER-ID', 100.00, 'TITHE', 'CASH', CURRENT_DATE),
  ('YOUR-USER-ID', 50.00, 'OFFERING', 'CASH', CURRENT_DATE - 7);
```

## Troubleshooting

### Error: "relation already exists"

This means you've already run part of the schema. To reset:

```sql
-- WARNING: This deletes all data!
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL ON SCHEMA public TO public;

-- Then run the database-schema.sql again
```

### Error: "permission denied for schema public"

Make sure you're using the correct database credentials. Check your `.env` file:

```
NEXT_PUBLIC_SUPABASE_URL=https://xcbrpksietgrzlkmhgut.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### Tables exist but RLS blocking access

If tables exist but you can't access data:

```sql
-- Check if RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';

-- View existing policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd
FROM pg_policies
WHERE schemaname = 'public';
```

### Profile not created after signup

Profiles should be auto-created on signup. If not, create manually:

```sql
-- Replace with your user ID and details
INSERT INTO profiles (id, first_name, last_name, role)
VALUES ('YOUR-USER-ID', 'John', 'Doe', 'ADMIN');
```

## After Setup

Once database is set up:

1. **Clear browser cache** (or open incognito/private window)
2. **Sign out** if you're logged in
3. **Sign in again**
4. Navigate to `/dashboard`
5. Dashboard should load within 5-10 seconds

## Verification Checklist

- [ ] All tables created in Supabase
- [ ] RLS policies applied
- [ ] Test user has a profile in `profiles` table
- [ ] Test user has role set (preferably 'ADMIN' for testing)
- [ ] Can sign in successfully
- [ ] Dashboard loads without "table not found" errors
- [ ] Dashboard shows data (even if all zeros)

## Quick Test Query

Run this to verify everything is working:

```sql
-- This should return your profile with role
SELECT 
  p.id, 
  p.first_name, 
  p.last_name, 
  p.role,
  au.email
FROM profiles p
JOIN auth.users au ON au.id = p.id
WHERE au.email = 'your-email@example.com';

-- This should return counts (can be 0)
SELECT 
  (SELECT COUNT(*) FROM profiles) as total_profiles,
  (SELECT COUNT(*) FROM attendance) as total_attendance,
  (SELECT COUNT(*) FROM events) as total_events,
  (SELECT COUNT(*) FROM giving) as total_giving;
```

## Need Help?

If you continue to have issues:

1. Check browser console for specific error messages
2. Check Supabase logs: Dashboard → Logs → Database
3. Verify environment variables are correct
4. Make sure you're using the correct Supabase project

The dashboard issue was fixed, but it requires the database to exist first!
