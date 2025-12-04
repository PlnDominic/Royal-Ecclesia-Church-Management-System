-- =====================================================
-- FIX TYPE MISMATCH - Make all IDs consistently UUID
-- =====================================================
-- This script standardizes all ID columns to UUID type
-- Run this AFTER running FIX_TYPE_MISMATCH.sql to diagnose
-- =====================================================

-- Enable uuid extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- STEP 1: Drop all foreign key constraints
-- =====================================================
DO $$ 
DECLARE
    r RECORD;
BEGIN
    FOR r IN (
        SELECT tc.constraint_name, tc.table_name
        FROM information_schema.table_constraints tc
        WHERE tc.constraint_type = 'FOREIGN KEY'
        AND tc.table_schema = 'public'
    )
    LOOP
        EXECUTE 'ALTER TABLE ' || quote_ident(r.table_name) || 
                ' DROP CONSTRAINT IF EXISTS ' || quote_ident(r.constraint_name) || ' CASCADE';
    END LOOP;
END $$;

-- =====================================================
-- STEP 2: Drop existing tables (clean slate approach)
-- =====================================================
DROP TABLE IF EXISTS public.event_registrations CASCADE;
DROP TABLE IF EXISTS public.prayer_requests CASCADE;
DROP TABLE IF EXISTS public.member_intake_submissions CASCADE;
DROP TABLE IF EXISTS public.member_intake_tokens CASCADE;
DROP TABLE IF EXISTS public.follow_ups CASCADE;
DROP TABLE IF EXISTS public.attendance CASCADE;
DROP TABLE IF EXISTS public.giving CASCADE;
DROP TABLE IF EXISTS public.events CASCADE;
DROP TABLE IF EXISTS public.members CASCADE;
DROP TABLE IF EXISTS public.visitors CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public.branches CASCADE;

-- =====================================================
-- STEP 3: Recreate tables with consistent UUID types
-- =====================================================

-- Branches table
CREATE TABLE public.branches (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  address text,
  phone text,
  email text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Profiles table (extends auth.users)
CREATE TABLE public.profiles (
  id uuid REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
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
  is_active boolean DEFAULT true,
  last_login_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Members table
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

-- Visitors table
CREATE TABLE public.visitors (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text,
  phone text,
  address text,
  city text,
  state text,
  zip_code text,
  visit_date date NOT NULL,
  service_type text NOT NULL CHECK (service_type IN ('SUNDAY_MORNING', 'SUNDAY_EVENING', 'WEDNESDAY_PRAYER', 'BIBLE_STUDY', 'SPECIAL_EVENT', 'OTHER')),
  visit_count integer DEFAULT 1,
  status text NOT NULL CHECK (status IN ('NEW', 'RETURNING', 'INTERESTED', 'CONVERTED', 'LOST')),
  source text CHECK (source IN ('ONLINE', 'REFERRAL', 'ADVERTISING', 'WALK_IN', 'OTHER')),
  invited_by text,
  interests text[],
  notes text,
  follow_up_status text CHECK (follow_up_status IN ('PENDING', 'SCHEDULED', 'COMPLETED', 'CANCELLED')),
  assigned_to uuid REFERENCES profiles(id),
  next_follow_up_date date,
  conversion_date date,
  member_id text,
  age_group text CHECK (age_group IN ('CHILD', 'TEEN', 'ADULT', 'SENIOR')),
  marital_status text CHECK (marital_status IN ('SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED')),
  children_count integer DEFAULT 0,
  occupation text,
  how_did_you_hear text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Attendance table
CREATE TABLE public.attendance (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  visitor_id uuid REFERENCES visitors(id) ON DELETE CASCADE,
  service_date date NOT NULL DEFAULT CURRENT_DATE,
  service_type text NOT NULL DEFAULT 'SUNDAY_SERVICE' CHECK (service_type IN ('SUNDAY_SERVICE', 'SUNDAY_MORNING', 'SUNDAY_EVENING', 'WEDNESDAY_PRAYER', 'BIBLE_STUDY', 'FRIDAY_YOUTH', 'SPECIAL_EVENT', 'OTHER')),
  status text NOT NULL DEFAULT 'PRESENT' CHECK (status IN ('PRESENT', 'ABSENT', 'LATE', 'EXCUSED')),
  check_in_time timestamp with time zone,
  check_out_time timestamp with time zone,
  notes text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  CONSTRAINT attendance_user_or_visitor CHECK (user_id IS NOT NULL OR visitor_id IS NOT NULL)
);

-- Giving table
CREATE TABLE public.giving (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  amount numeric NOT NULL,
  giving_type text NOT NULL CHECK (giving_type IN ('TITHE', 'OFFERING', 'SPECIAL_OFFERING', 'DONATION', 'BUILDING_FUND')),
  payment_method text NOT NULL CHECK (payment_method IN ('CASH', 'CHECK', 'ONLINE', 'BANK_TRANSFER', 'MOBILE_MONEY')),
  transaction_date date NOT NULL,
  reference_number text,
  description text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Events table
CREATE TABLE public.events (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  description text,
  event_date timestamp with time zone,
  start_date timestamp with time zone NOT NULL,
  end_date timestamp with time zone,
  location text,
  max_attendees integer,
  registration_deadline date,
  is_active boolean DEFAULT true,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Event Registrations table
CREATE TABLE public.event_registrations (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id uuid REFERENCES events(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  status text DEFAULT 'REGISTERED' CHECK (status IN ('REGISTERED', 'ATTENDED', 'CANCELLED', 'NO_SHOW')),
  registration_date timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  notes text,
  UNIQUE(event_id, user_id)
);

-- Prayer Requests table
CREATE TABLE public.prayer_requests (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL CHECK (category IN ('HEALTH', 'FAMILY', 'CAREER', 'MINISTRY', 'FINANCIAL', 'SPIRITUAL', 'OTHER')),
  priority text NOT NULL CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH')),
  status text NOT NULL CHECK (status IN ('ACTIVE', 'ANSWERED', 'CLOSED')),
  is_anonymous boolean DEFAULT false,
  answered_date date,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Follow-ups table for member engagement tracking
CREATE TABLE public.follow_ups (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  created_by uuid REFERENCES auth.users(id) NOT NULL,
  updated_by uuid REFERENCES auth.users(id),
  member_id uuid REFERENCES members(id) NOT NULL,
  type text NOT NULL CHECK (type IN ('visit', 'call', 'email', 'text', 'prayer', 'other')),
  priority text NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  assigned_to text NOT NULL,
  due_date date NOT NULL,
  completed_date date,
  description text NOT NULL,
  notes text,
  communication_channel text CHECK (communication_channel IN ('phone', 'email', 'text', 'visit', 'other')),
  branch_id uuid REFERENCES branches(id) NOT NULL,
  related_event_id uuid REFERENCES events(id)
);

-- Member intake token system
CREATE TABLE public.member_intake_tokens (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  token text NOT NULL UNIQUE,
  email text,
  metadata jsonb,
  expires_at timestamp with time zone,
  used_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  created_by uuid REFERENCES profiles(id) NOT NULL
);

CREATE TABLE public.member_intake_submissions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  token_id uuid REFERENCES member_intake_tokens(id) ON DELETE CASCADE NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text,
  phone text,
  address text,
  city text,
  state text,
  zip_code text,
  date_of_birth date,
  marital_status text,
  occupation text,
  emergency_contact text,
  emergency_phone text,
  household_size integer,
  notes text,
  extra_data jsonb,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =====================================================
-- STEP 4: Create indexes
-- =====================================================
CREATE INDEX idx_profiles_branch_id ON profiles(branch_id);
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_is_active ON profiles(is_active);
CREATE INDEX idx_members_profile_id ON members(profile_id);
CREATE INDEX idx_members_membership_date ON members(membership_date);
CREATE INDEX idx_visitors_visit_date ON visitors(visit_date);
CREATE INDEX idx_visitors_status ON visitors(status);
CREATE INDEX idx_visitors_follow_up_status ON visitors(follow_up_status);
CREATE INDEX idx_visitors_assigned_to ON visitors(assigned_to);
CREATE INDEX idx_attendance_user_id ON attendance(user_id);
CREATE INDEX idx_attendance_visitor_id ON attendance(visitor_id);
CREATE INDEX idx_attendance_service_date ON attendance(service_date);
CREATE INDEX idx_attendance_service_type ON attendance(service_type);
CREATE INDEX idx_attendance_status ON attendance(status);
CREATE INDEX idx_giving_user_id ON giving(user_id);
CREATE INDEX idx_giving_transaction_date ON giving(transaction_date);
CREATE INDEX idx_events_start_date ON events(start_date);
CREATE INDEX idx_events_is_active ON events(is_active);
CREATE INDEX idx_event_registrations_event_id ON event_registrations(event_id);
CREATE INDEX idx_event_registrations_user_id ON event_registrations(user_id);
CREATE INDEX idx_prayer_requests_user_id ON prayer_requests(user_id);
CREATE INDEX idx_prayer_requests_status ON prayer_requests(status);
CREATE INDEX idx_follow_ups_member_id ON follow_ups(member_id);
CREATE INDEX idx_follow_ups_assigned_to ON follow_ups(assigned_to);
CREATE INDEX idx_follow_ups_status ON follow_ups(status);
CREATE INDEX idx_follow_ups_due_date ON follow_ups(due_date);
CREATE INDEX idx_follow_ups_priority ON follow_ups(priority);
CREATE INDEX idx_follow_ups_branch_id ON follow_ups(branch_id);
CREATE INDEX idx_member_intake_tokens_created_by ON member_intake_tokens(created_by);
CREATE INDEX idx_member_intake_tokens_token ON member_intake_tokens(token);
CREATE INDEX idx_member_intake_submissions_token_id ON member_intake_submissions(token_id);

-- =====================================================
-- STEP 5: Enable RLS
-- =====================================================
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.giving ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prayer_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follow_ups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_intake_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_intake_submissions ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- STEP 6: Create RLS policies (Permissive for development)
-- =====================================================
CREATE POLICY "Allow all operations on branches" ON branches FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on profiles" ON profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on members" ON members FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on visitors" ON visitors FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on attendance" ON attendance FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on giving" ON giving FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on events" ON events FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on event_registrations" ON event_registrations FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on prayer_requests" ON prayer_requests FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on follow_ups" ON follow_ups FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on member_intake_tokens" ON member_intake_tokens FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on member_intake_submissions" ON member_intake_submissions FOR ALL USING (true) WITH CHECK (true);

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

CREATE TRIGGER update_branches_updated_at BEFORE UPDATE ON branches
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_members_updated_at BEFORE UPDATE ON members
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_visitors_updated_at BEFORE UPDATE ON visitors
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_attendance_updated_at BEFORE UPDATE ON attendance
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_giving_updated_at BEFORE UPDATE ON giving
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_prayer_requests_updated_at BEFORE UPDATE ON prayer_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_follow_ups_updated_at BEFORE UPDATE ON follow_ups
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_member_intake_submissions_updated_at BEFORE UPDATE ON member_intake_submissions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- STEP 8: Insert default branch
-- =====================================================
INSERT INTO public.branches (name, address, phone, email) 
SELECT 
  'Main Branch',
  '123 Church Street, Accra, Ghana',
  '+233 123 456 789',
  'info@kadoshroyalecclesia.org'
WHERE NOT EXISTS (SELECT 1 FROM branches WHERE name = 'Main Branch');

-- =====================================================
-- STEP 9: Create auto-profile trigger
-- =====================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  default_branch_id uuid;
BEGIN
  SELECT id INTO default_branch_id FROM public.branches WHERE name = 'Main Branch' LIMIT 1;
  
  INSERT INTO public.profiles (
    id,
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
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- VERIFICATION
-- =====================================================
SELECT 
  'Setup Complete!' as status,
  (SELECT COUNT(*) FROM branches) as branches_count,
  (SELECT COUNT(*) FROM profiles) as profiles_count,
  (SELECT COUNT(*) FROM members) as members_count,
  (SELECT COUNT(*) FROM visitors) as visitors_count,
  (SELECT COUNT(*) FROM attendance) as attendance_count,
  (SELECT COUNT(*) FROM giving) as giving_count,
  (SELECT COUNT(*) FROM events) as events_count,
  (SELECT COUNT(*) FROM follow_ups) as follow_ups_count,
  (SELECT COUNT(*) FROM member_intake_tokens) as intake_tokens_count,
  (SELECT COUNT(*) FROM member_intake_submissions) as intake_submissions_count;

-- Show all table columns and their types
SELECT 
  table_name, 
  column_name, 
  data_type
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name IN ('branches', 'profiles', 'members')
  AND column_name LIKE '%id%'
ORDER BY table_name, ordinal_position;
