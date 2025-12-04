-- Safe Church Management Schema Update for Supabase
-- This script safely handles existing policies and tables

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing policies if they exist (to avoid conflicts)
-- Only drop policies if the tables exist
DO $$ 
BEGIN
  -- Drop branch policies
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'branches') THEN
    DROP POLICY IF EXISTS "Anyone can view branches" ON branches;
    DROP POLICY IF EXISTS "Admins can modify branches" ON branches;
  END IF;
  
  -- Drop profile policies
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'profiles') THEN
    DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
    DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
    DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
    DROP POLICY IF EXISTS "Admins can modify all profiles" ON profiles;
  END IF;
  
  -- Drop member policies
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'members') THEN
    DROP POLICY IF EXISTS "Users can view own member info" ON members;
    DROP POLICY IF EXISTS "Users can update own member info" ON members;
    DROP POLICY IF EXISTS "Admins can view all member info" ON members;
    DROP POLICY IF EXISTS "Admins can modify all member info" ON members;
  END IF;
  
  -- Drop follow_ups policies
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'follow_ups') THEN
    DROP POLICY IF EXISTS "Users can view assigned follow-ups" ON follow_ups;
    DROP POLICY IF EXISTS "Users can create follow-ups" ON follow_ups;
    DROP POLICY IF EXISTS "Users can update assigned follow-ups" ON follow_ups;
    DROP POLICY IF EXISTS "Admins can view all follow-ups" ON follow_ups;
    DROP POLICY IF EXISTS "Admins can modify all follow-ups" ON follow_ups;
  END IF;
END $$;

-- Create branches table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.branches (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  address text,
  phone text,
  email text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create profiles table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text,
  role text DEFAULT 'MEMBER' CHECK (role IN ('ADMIN', 'PASTOR', 'LEADER', 'MEMBER')),
  branch_id uuid REFERENCES branches(id),
  phone text,
  date_of_birth date,
  is_active boolean DEFAULT true,
  last_login_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create members table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.members (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  membership_date date DEFAULT CURRENT_DATE,
  marital_status text CHECK (marital_status IN ('SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED')),
  emergency_contact text,
  emergency_phone text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create follow_ups table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.follow_ups (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  created_by uuid REFERENCES auth.users(id) NOT NULL,
  updated_by uuid REFERENCES auth.users(id),
  
  member_id uuid REFERENCES public.members(id) NOT NULL,
  type text NOT NULL CHECK (type IN ('visit', 'call', 'email', 'text', 'prayer', 'other')),
  priority text NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  assigned_to text NOT NULL,
  due_date date NOT NULL,
  completed_date date,
  description text NOT NULL,
  notes text,
  communication_channel text CHECK (communication_channel IN ('phone', 'email', 'text', 'visit', 'other')),
  branch_id uuid REFERENCES public.branches(id) NOT NULL,
  related_event_id uuid
);

-- Enable RLS on all tables
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follow_ups ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Anyone can view branches" ON branches FOR SELECT USING (true);
CREATE POLICY "Admins can modify branches" ON branches FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'ADMIN')
);

CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'ADMIN')
);
CREATE POLICY "Admins can modify all profiles" ON profiles FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'ADMIN')
);

CREATE POLICY "Users can view own member info" ON members FOR SELECT USING (auth.uid() = profile_id);
CREATE POLICY "Users can update own member info" ON members FOR UPDATE USING (auth.uid() = profile_id);
CREATE POLICY "Admins can view all member info" ON members FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'ADMIN')
);
CREATE POLICY "Admins can modify all member info" ON members FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'ADMIN')
);

CREATE POLICY "Users can view assigned follow-ups" ON follow_ups FOR SELECT USING (
  assigned_to = (SELECT first_name || ' ' || last_name FROM profiles WHERE id = auth.uid()) OR
  created_by = auth.uid()
);
CREATE POLICY "Users can create follow-ups" ON follow_ups FOR INSERT WITH CHECK (created_by = auth.uid());
CREATE POLICY "Users can update assigned follow-ups" ON follow_ups FOR UPDATE USING (
  assigned_to = (SELECT first_name || ' ' || last_name FROM profiles WHERE id = auth.uid()) OR
  created_by = auth.uid()
);
CREATE POLICY "Admins can view all follow-ups" ON follow_ups FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'ADMIN')
);
CREATE POLICY "Admins can modify all follow-ups" ON follow_ups FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'ADMIN')
);

-- Create indexes (using IF NOT EXISTS to avoid conflicts)
CREATE INDEX IF NOT EXISTS idx_profiles_branch_id ON profiles(branch_id);
CREATE INDEX IF NOT EXISTS idx_members_profile_id ON members(profile_id);
CREATE INDEX IF NOT EXISTS idx_follow_ups_member_id ON follow_ups(member_id);
CREATE INDEX IF NOT EXISTS idx_follow_ups_status ON follow_ups(status);
CREATE INDEX IF NOT EXISTS idx_follow_ups_due_date ON follow_ups(due_date);

-- Insert default branch (only if it doesn't exist)
INSERT INTO public.branches (id, name, address, phone, email) 
SELECT 
  gen_random_uuid(),
  'Main Branch',
  '123 Church Street, Accra, Ghana',
  '+233 123 456 789',
  'info@kadoshroyalecclesia.org'
WHERE NOT EXISTS (SELECT 1 FROM branches WHERE name = 'Main Branch');
