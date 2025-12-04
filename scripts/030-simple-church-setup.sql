-- Simple Church Management Setup
-- This script creates the essential tables in the correct order to avoid foreign key issues

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create branches table first (no dependencies)
CREATE TABLE IF NOT EXISTS public.branches (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  address text,
  phone text,
  email text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create profiles table (depends on auth.users)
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

-- Create members table (depends on profiles)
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

-- Create visitors table (minimal dependencies)
CREATE TABLE IF NOT EXISTS public.visitors (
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

-- Create events table (no dependencies)
CREATE TABLE IF NOT EXISTS public.events (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  description text,
  event_date timestamp with time zone NOT NULL,
  location text,
  event_type text DEFAULT 'SERVICE' CHECK (event_type IN ('SERVICE', 'MEETING', 'CONFERENCE', 'SOCIAL', 'OTHER')),
  status text DEFAULT 'UPCOMING' CHECK (status IN ('UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED')),
  attendees integer DEFAULT 0,
  organizer text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create attendance table (depends on members and visitors)
CREATE TABLE IF NOT EXISTS public.attendance (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id uuid REFERENCES members(id),
  visitor_id uuid REFERENCES visitors(id),
  service_date date NOT NULL,
  service_type text NOT NULL CHECK (service_type IN ('SUNDAY_MORNING', 'SUNDAY_EVENING', 'WEDNESDAY_PRAYER', 'BIBLE_STUDY', 'SPECIAL_EVENT', 'OTHER')),
  status text NOT NULL CHECK (status IN ('PRESENT', 'ABSENT', 'LATE', 'EXCUSED')),
  notes text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create giving table (depends on members and visitors)
CREATE TABLE IF NOT EXISTS public.giving (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id uuid REFERENCES members(id),
  visitor_id uuid REFERENCES visitors(id),
  amount numeric(10,2) NOT NULL,
  transaction_date date NOT NULL,
  payment_method text CHECK (payment_method IN ('CASH', 'CARD', 'BANK_TRANSFER', 'MOBILE_MONEY', 'CHECK', 'OTHER')),
  category text CHECK (category IN ('TITHE', 'OFFERING', 'DONATION', 'SPECIAL_PROJECT', 'OTHER')),
  description text,
  reference_number text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create follow_ups table (depends on members and branches)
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
  branch_id uuid REFERENCES public.branches(id),
  related_event_id uuid
);

-- Enable RLS on all tables
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follow_ups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.giving ENABLE ROW LEVEL SECURITY;

-- Create permissive RLS policies for development/testing
-- These allow any authenticated user to perform all operations

-- Branches policies
DROP POLICY IF EXISTS "Allow all operations on branches" ON branches;
CREATE POLICY "Allow all operations on branches" ON branches
  FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

-- Profiles policies
DROP POLICY IF EXISTS "Allow all operations on profiles" ON profiles;
CREATE POLICY "Allow all operations on profiles" ON profiles
  FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

-- Members policies
DROP POLICY IF EXISTS "Allow all operations on members" ON members;
CREATE POLICY "Allow all operations on members" ON members
  FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

-- Visitors policies
DROP POLICY IF EXISTS "Allow all operations on visitors" ON visitors;
CREATE POLICY "Allow all operations on visitors" ON visitors
  FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

-- Follow-ups policies
DROP POLICY IF EXISTS "Allow all operations on follow_ups" ON follow_ups;
CREATE POLICY "Allow all operations on follow_ups" ON follow_ups
  FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

-- Events policies
DROP POLICY IF EXISTS "Allow all operations on events" ON events;
CREATE POLICY "Allow all operations on events" ON events
  FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

-- Attendance policies
DROP POLICY IF EXISTS "Allow all operations on attendance" ON attendance;
CREATE POLICY "Allow all operations on attendance" ON attendance
  FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

-- Giving policies
DROP POLICY IF EXISTS "Allow all operations on giving" ON giving;
CREATE POLICY "Allow all operations on giving" ON giving
  FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_branch_id ON profiles(branch_id);
CREATE INDEX IF NOT EXISTS idx_members_profile_id ON members(profile_id);
CREATE INDEX IF NOT EXISTS idx_visitors_visit_date ON visitors(visit_date);
CREATE INDEX IF NOT EXISTS idx_visitors_status ON visitors(status);
CREATE INDEX IF NOT EXISTS idx_visitors_follow_up_status ON visitors(follow_up_status);
CREATE INDEX IF NOT EXISTS idx_visitors_assigned_to ON visitors(assigned_to);
CREATE INDEX IF NOT EXISTS idx_follow_ups_member_id ON follow_ups(member_id);
CREATE INDEX IF NOT EXISTS idx_follow_ups_status ON follow_ups(status);
CREATE INDEX IF NOT EXISTS idx_follow_ups_due_date ON follow_ups(due_date);
CREATE INDEX IF NOT EXISTS idx_attendance_service_date ON attendance(service_date);
CREATE INDEX IF NOT EXISTS idx_attendance_member_id ON attendance(member_id);
CREATE INDEX IF NOT EXISTS idx_giving_transaction_date ON giving(transaction_date);
CREATE INDEX IF NOT EXISTS idx_giving_member_id ON giving(member_id);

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

CREATE TRIGGER update_visitors_updated_at
  BEFORE UPDATE ON visitors
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_follow_ups_updated_at
  BEFORE UPDATE ON follow_ups
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_attendance_updated_at
  BEFORE UPDATE ON attendance
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_giving_updated_at
  BEFORE UPDATE ON giving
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

-- Insert sample visitor data for testing
INSERT INTO public.visitors (
  first_name, 
  last_name, 
  email, 
  phone, 
  address, 
  city, 
  visit_date, 
  service_type, 
  visit_count, 
  status, 
  source, 
  follow_up_status,
  age_group,
  marital_status
) VALUES 
(
  'John', 
  'Doe', 
  'john.doe@example.com', 
  '+233123456789', 
  '123 Main Street', 
  'Accra', 
  CURRENT_DATE, 
  'SUNDAY_MORNING', 
  1, 
  'NEW', 
  'WALK_IN', 
  'PENDING',
  'ADULT',
  'SINGLE'
),
(
  'Jane', 
  'Smith', 
  'jane.smith@example.com', 
  '+233987654321', 
  '456 Oak Avenue', 
  'Kumasi', 
  CURRENT_DATE - INTERVAL '1 day', 
  'SUNDAY_EVENING', 
  2, 
  'RETURNING', 
  'REFERRAL', 
  'SCHEDULED',
  'ADULT',
  'MARRIED'
)
ON CONFLICT (id) DO NOTHING;

-- Verify setup
SELECT 'Church management schema setup completed successfully' as status;
SELECT 
  (SELECT COUNT(*) FROM branches) as branches_count,
  (SELECT COUNT(*) FROM profiles) as profiles_count,
  (SELECT COUNT(*) FROM members) as members_count,
  (SELECT COUNT(*) FROM visitors) as visitors_count,
  (SELECT COUNT(*) FROM follow_ups) as follow_ups_count,
  (SELECT COUNT(*) FROM events) as events_count,
  (SELECT COUNT(*) FROM attendance) as attendance_count,
  (SELECT COUNT(*) FROM giving) as giving_count;
