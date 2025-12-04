-- Create Members and Profiles Tables
-- This script creates the necessary tables for member management

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create branches table first (if it doesn't exist)
CREATE TABLE IF NOT EXISTS public.branches (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  address text,
  phone text,
  email text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create profiles table (extends auth.users)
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
  address text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create members table
CREATE TABLE IF NOT EXISTS public.members (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  membership_date date DEFAULT CURRENT_DATE,
  marital_status text CHECK (marital_status IN ('SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED')),
  emergency_contact text,
  emergency_phone text,
  department text,
  skills text[],
  notes text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS on all tables
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;

-- Create permissive RLS policies for development/testing
-- Branches policies
DROP POLICY IF EXISTS "Allow all operations on branches" ON branches;
CREATE POLICY "Allow all operations on branches" ON branches
  FOR ALL USING (true) WITH CHECK (true);

-- Profiles policies
DROP POLICY IF EXISTS "Allow all operations on profiles" ON profiles;
CREATE POLICY "Allow all operations on profiles" ON profiles
  FOR ALL USING (true) WITH CHECK (true);

-- Members policies
DROP POLICY IF EXISTS "Allow all operations on members" ON members;
CREATE POLICY "Allow all operations on members" ON members
  FOR ALL USING (true) WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_branch_id ON profiles(branch_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_is_active ON profiles(is_active);
CREATE INDEX IF NOT EXISTS idx_members_profile_id ON members(profile_id);
CREATE INDEX IF NOT EXISTS idx_members_membership_date ON members(membership_date);

-- Create a function to update the updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_branches_updated_at
  BEFORE UPDATE ON branches
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_members_updated_at
  BEFORE UPDATE ON members
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default branch
INSERT INTO public.branches (id, name, address, phone, email) 
SELECT 
  gen_random_uuid(),
  'Main Branch',
  '123 Church Street, Accra, Ghana',
  '+233 123 456 789',
  'info@kadoshroyalecclesia.org'
WHERE NOT EXISTS (SELECT 1 FROM branches WHERE name = 'Main Branch');

-- Note: Sample profile and member data cannot be inserted automatically
-- because profiles must reference actual users from auth.users table.
-- You'll need to create users through the authentication system first,
-- then profiles and members will be created automatically.

-- The following is commented out to avoid foreign key constraint errors:
/*
-- Insert sample profile and member data for testing
INSERT INTO public.profiles (
  id,
  first_name,
  last_name,
  email,
  role,
  phone,
  is_active,
  address
) VALUES 
(
  gen_random_uuid(),
  'John',
  'Doe',
  'john.doe@example.com',
  'MEMBER',
  '+233123456789',
  true,
  '123 Main Street, Accra'
),
(
  gen_random_uuid(),
  'Jane',
  'Smith',
  'jane.smith@example.com',
  'LEADER',
  '+233987654321',
  true,
  '456 Oak Avenue, Kumasi'
)
ON CONFLICT (id) DO NOTHING;

-- Get the profile IDs to create members
WITH profile_ids AS (
  SELECT id FROM profiles WHERE first_name IN ('John', 'Jane')
)
INSERT INTO public.members (
  profile_id,
  membership_date,
  marital_status,
  emergency_contact,
  emergency_phone,
  department,
  skills
)
SELECT 
  p.id,
  CURRENT_DATE - INTERVAL '1 year',
  'MARRIED',
  'Emergency Contact',
  '+233111111111',
  'General',
  ARRAY['Leadership', 'Teaching']
FROM profile_ids p
WHERE NOT EXISTS (SELECT 1 FROM members WHERE profile_id = p.id);
*/

-- Verify setup
SELECT 'Members and profiles tables created successfully' as status;
SELECT 
  (SELECT COUNT(*) FROM branches) as branches_count,
  (SELECT COUNT(*) FROM profiles) as profiles_count,
  (SELECT COUNT(*) FROM members) as members_count;
