-- =====================================================
-- COMPLETE FIX FOR MEMBER INTAKE SYSTEM
-- =====================================================
-- This script fixes the profiles table and adds all
-- required tables for the enhanced member system
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- STEP 1: Fix profiles table structure
-- =====================================================
-- Drop the existing tables in correct order (respecting foreign keys)
DROP TABLE IF EXISTS public.family_connections CASCADE;
DROP TABLE IF EXISTS public.member_ministries CASCADE;
DROP TABLE IF EXISTS public.member_skills CASCADE;
DROP TABLE IF EXISTS public.spiritual_milestones CASCADE;
DROP TABLE IF EXISTS public.ministries CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- Recreate profiles with independent ID (not tied to auth.users)
CREATE TABLE public.profiles (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  auth_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text,
  role text DEFAULT 'MEMBER' CHECK (role IN ('ADMIN', 'PASTOR', 'LEADER', 'MEMBER')),
  branch_id uuid REFERENCES branches(id),
  phone text,
  date_of_birth date,
  address text,
  city text,
  state text,
  zip_code text,
  gender text,
  profile_photo_url text,
  profile_photo_alt text,
  is_active boolean DEFAULT true,
  last_login_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(auth_user_id)
);

-- =====================================================
-- STEP 2: Create enhanced member profile tables
-- =====================================================

-- Family connections table
CREATE TABLE public.family_connections (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  related_member_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  relationship_type text NOT NULL CHECK (relationship_type IN ('spouse', 'parent', 'child', 'sibling', 'guardian', 'other')),
  notes text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Ministries table
CREATE TABLE public.ministries (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  description text,
  leader_id uuid REFERENCES profiles(id),
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Member ministry involvement table
CREATE TABLE public.member_ministries (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  ministry_id uuid NOT NULL REFERENCES ministries(id) ON DELETE CASCADE,
  role text NOT NULL,
  start_date date,
  end_date date,
  is_active boolean DEFAULT true,
  notes text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(member_id, ministry_id)
);

-- Spiritual milestones table
CREATE TABLE public.spiritual_milestones (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  milestone_type text NOT NULL CHECK (milestone_type IN ('baptism', 'membership', 'confirmation', 'marriage', 'ordination', 'other')),
  milestone_date date NOT NULL,
  location text,
  officiant text,
  notes text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Member skills and talents table
CREATE TABLE public.member_skills (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  skill_name text NOT NULL,
  skill_category text NOT NULL CHECK (skill_category IN ('music', 'teaching', 'administration', 'hospitality', 'technical', 'outreach', 'children', 'youth', 'seniors', 'other')),
  proficiency_level text NOT NULL CHECK (proficiency_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
  experience_years integer DEFAULT 0,
  is_available_for_ministry boolean DEFAULT true,
  notes text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =====================================================
-- STEP 3: Recreate members table with proper FK
-- =====================================================
DROP TABLE IF EXISTS public.members CASCADE;

CREATE TABLE public.members (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  membership_date date DEFAULT CURRENT_DATE,
  baptism_date date,
  marital_status text CHECK (marital_status IN ('SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED')),
  emergency_contact text,
  emergency_phone text,
  emergency_email text,
  emergency_relationship text,
  department text,
  skills text[],
  interests text[],
  notes text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =====================================================
-- STEP 4: Create indexes
-- =====================================================
CREATE INDEX idx_profiles_auth_user_id ON profiles(auth_user_id);
CREATE INDEX idx_profiles_branch_id ON profiles(branch_id);
CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_is_active ON profiles(is_active);
CREATE INDEX idx_members_profile_id ON members(profile_id);
CREATE INDEX idx_members_membership_date ON members(membership_date);
CREATE INDEX idx_family_connections_member_id ON family_connections(member_id);
CREATE INDEX idx_family_connections_related_member_id ON family_connections(related_member_id);
CREATE INDEX idx_member_ministries_member_id ON member_ministries(member_id);
CREATE INDEX idx_member_ministries_ministry_id ON member_ministries(ministry_id);
CREATE INDEX idx_spiritual_milestones_member_id ON spiritual_milestones(member_id);
CREATE INDEX idx_member_skills_member_id ON member_skills(member_id);

-- =====================================================
-- STEP 5: Enable RLS
-- =====================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ministries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_ministries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spiritual_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_skills ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- STEP 6: Create RLS policies (permissive for development)
-- =====================================================
-- Profiles - Allow all for development
DROP POLICY IF EXISTS "Allow all operations on profiles" ON profiles;
CREATE POLICY "Allow all operations on profiles" ON profiles FOR ALL USING (true) WITH CHECK (true);

-- Members - Allow all for development
DROP POLICY IF EXISTS "Allow all operations on members" ON members;
CREATE POLICY "Allow all operations on members" ON members FOR ALL USING (true) WITH CHECK (true);

-- Family connections - Allow all for development
DROP POLICY IF EXISTS "Allow all operations on family_connections" ON family_connections;
CREATE POLICY "Allow all operations on family_connections" ON family_connections FOR ALL USING (true) WITH CHECK (true);

-- Ministries - Allow all for development
DROP POLICY IF EXISTS "Allow all operations on ministries" ON ministries;
CREATE POLICY "Allow all operations on ministries" ON ministries FOR ALL USING (true) WITH CHECK (true);

-- Member ministries - Allow all for development
DROP POLICY IF EXISTS "Allow all operations on member_ministries" ON member_ministries;
CREATE POLICY "Allow all operations on member_ministries" ON member_ministries FOR ALL USING (true) WITH CHECK (true);

-- Spiritual milestones - Allow all for development
DROP POLICY IF EXISTS "Allow all operations on spiritual_milestones" ON spiritual_milestones;
CREATE POLICY "Allow all operations on spiritual_milestones" ON spiritual_milestones FOR ALL USING (true) WITH CHECK (true);

-- Member skills - Allow all for development
DROP POLICY IF EXISTS "Allow all operations on member_skills" ON member_skills;
CREATE POLICY "Allow all operations on member_skills" ON member_skills FOR ALL USING (true) WITH CHECK (true);

-- =====================================================
-- STEP 7: Create triggers for updated_at
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_members_updated_at ON members;
CREATE TRIGGER update_members_updated_at BEFORE UPDATE ON members
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_family_connections_updated_at ON family_connections;
CREATE TRIGGER update_family_connections_updated_at BEFORE UPDATE ON family_connections
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_ministries_updated_at ON ministries;
CREATE TRIGGER update_ministries_updated_at BEFORE UPDATE ON ministries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_member_ministries_updated_at ON member_ministries;
CREATE TRIGGER update_member_ministries_updated_at BEFORE UPDATE ON member_ministries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_spiritual_milestones_updated_at ON spiritual_milestones;
CREATE TRIGGER update_spiritual_milestones_updated_at BEFORE UPDATE ON spiritual_milestones
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_member_skills_updated_at ON member_skills;
CREATE TRIGGER update_member_skills_updated_at BEFORE UPDATE ON member_skills
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- STEP 8: Update auto-profile creation trigger
-- =====================================================
-- This trigger creates a profile when a user signs up with auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  default_branch_id uuid;
BEGIN
  -- Get the default branch ID
  SELECT id INTO default_branch_id FROM public.branches WHERE name = 'Main Branch' LIMIT 1;
  
  -- Create a profile linked to the auth user
  INSERT INTO public.profiles (
    auth_user_id,
    first_name,
    last_name,
    email,
    role,
    branch_id,
    is_active
  ) VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'first_name', 'User'),
    COALESCE(NEW.raw_user_meta_data->>'last_name', 'Name'),
    NEW.email,
    'MEMBER',
    default_branch_id,
    true
  )
  ON CONFLICT (auth_user_id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- STEP 9: Insert sample ministries
-- =====================================================
INSERT INTO ministries (name, description) VALUES
('Worship Team', 'Leading worship and music ministry'),
('Children''s Ministry', 'Teaching and caring for children'),
('Youth Ministry', 'Mentoring and discipling youth'),
('Hospitality', 'Welcoming visitors and members'),
('Technical Team', 'Audio, visual, and technical support'),
('Outreach', 'Community outreach and evangelism'),
('Prayer Team', 'Leading prayer and intercession'),
('Administration', 'Church administration and support')
ON CONFLICT DO NOTHING;

-- =====================================================
-- VERIFICATION
-- =====================================================
SELECT 
  'Member Intake Setup Complete!' as status,
  (SELECT COUNT(*) FROM profiles) as profiles_count,
  (SELECT COUNT(*) FROM members) as members_count,
  (SELECT COUNT(*) FROM ministries) as ministries_count;

-- Show profiles table structure
SELECT 
  column_name, 
  data_type,
  is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'profiles'
ORDER BY ordinal_position;
