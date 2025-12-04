-- Production Database Setup for Kadosh Royal Ecclesia
-- This script sets up the complete database schema for production use

-- Drop existing policies to start fresh
DO $$ 
DECLARE
    r RECORD;
BEGIN
    FOR r IN (SELECT schemaname, tablename FROM pg_tables WHERE schemaname = 'public') LOOP
        EXECUTE 'DROP POLICY IF EXISTS "service_role_all_access" ON ' || quote_ident(r.schemaname) || '.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS "Enable all for service role" ON ' || quote_ident(r.schemaname) || '.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS "Allow all for service role" ON ' || quote_ident(r.schemaname) || '.' || quote_ident(r.tablename);
    END LOOP;
END $$;

-- Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
    id uuid PRIMARY KEY,
    first_name text,
    last_name text,
    email text,
    phone text,
    role text DEFAULT 'MEMBER' CHECK (role IN ('ADMIN', 'PASTOR', 'LEADER', 'MEMBER')),
    is_active boolean DEFAULT true,
    last_login_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    date_of_birth date,
    gender text,
    address text,
    city text,
    state text,
    zip_code text,
    occupation text,
    departments text[],
    skills text[],
    notes text
);

-- Create members table
CREATE TABLE IF NOT EXISTS public.members (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    membership_date date,
    baptism_date date,
    marital_status text,
    emergency_contact text,
    emergency_phone text,
    skills text[],
    interests text[],
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create attendance table
CREATE TABLE IF NOT EXISTS public.attendance (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    service_date date NOT NULL,
    status text NOT NULL CHECK (status IN ('PRESENT', 'ABSENT', 'LATE', 'EXCUSED')),
    service_type text DEFAULT 'SUNDAY_SERVICE' CHECK (service_type IN ('SUNDAY_SERVICE', 'SUNDAY_EVENING', 'MIDWEEK', 'SPECIAL_EVENT')),
    check_in_time time,
    check_out_time time,
    notes text,
    recorded_by uuid REFERENCES public.profiles(id),
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create giving table
CREATE TABLE IF NOT EXISTS public.giving (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    amount decimal(10,2) NOT NULL,
    giving_type text DEFAULT 'TITHE' CHECK (giving_type IN ('TITHE', 'OFFERING', 'SPECIAL_OFFERING', 'DONATION')),
    payment_method text DEFAULT 'CASH' CHECK (payment_method IN ('CASH', 'CHECK', 'ONLINE', 'BANK_TRANSFER')),
    transaction_date date NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create events table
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

-- Create visitors table
CREATE TABLE IF NOT EXISTS public.visitors (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    first_name text NOT NULL,
    last_name text NOT NULL,
    email text,
    phone text NOT NULL,
    address text,
    city text,
    state text,
    zip_code text,
    visit_date date NOT NULL,
    service_type text NOT NULL DEFAULT 'SUNDAY_SERVICE',
    visit_count integer DEFAULT 1 NOT NULL,
    status text NOT NULL DEFAULT 'NEW',
    source text NOT NULL DEFAULT 'WALK_IN',
    invited_by text,
    interests text[],
    notes text,
    follow_up_status text DEFAULT 'NONE',
    follow_up_date date,
    assigned_to text,
    assigned_to_user_id uuid REFERENCES public.profiles(id),
    next_follow_up_date date,
    conversion_date date,
    member_id uuid REFERENCES public.members(id),
    age_group text,
    marital_status text,
    children_count integer DEFAULT 0,
    occupation text,
    how_did_you_hear text,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create prayer_requests table
CREATE TABLE IF NOT EXISTS public.prayer_requests (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    category text NOT NULL,
    priority text NOT NULL DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH')),
    status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'ANSWERED', 'CLOSED')),
    is_anonymous boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create event_registrations table
CREATE TABLE IF NOT EXISTS public.event_registrations (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    event_id uuid REFERENCES public.events(id) ON DELETE CASCADE NOT NULL,
    registration_date timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    status text NOT NULL DEFAULT 'REGISTERED' CHECK (status IN ('REGISTERED', 'ATTENDED', 'CANCELLED')),
    notes text,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.giving ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prayer_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for service role access
CREATE POLICY "service_role_all_access" ON public.profiles FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_role_all_access" ON public.members FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_role_all_access" ON public.attendance FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_role_all_access" ON public.giving FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_role_all_access" ON public.events FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_role_all_access" ON public.visitors FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_role_all_access" ON public.prayer_requests FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_role_all_access" ON public.event_registrations FOR ALL USING (auth.role() = 'service_role');

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_is_active ON public.profiles(is_active);

CREATE INDEX IF NOT EXISTS idx_members_user_id ON public.members(user_id);
CREATE INDEX IF NOT EXISTS idx_attendance_user_id ON public.attendance(user_id);
CREATE INDEX IF NOT EXISTS idx_attendance_service_date ON public.attendance(service_date);
CREATE INDEX IF NOT EXISTS idx_attendance_recorded_by ON public.attendance(recorded_by);
CREATE INDEX IF NOT EXISTS idx_giving_user_id ON public.giving(user_id);
CREATE INDEX IF NOT EXISTS idx_giving_transaction_date ON public.giving(transaction_date);
CREATE INDEX IF NOT EXISTS idx_events_event_date ON public.events(event_date);
CREATE INDEX IF NOT EXISTS idx_visitors_visit_date ON public.visitors(visit_date);
CREATE INDEX IF NOT EXISTS idx_visitors_assigned_to_user_id ON public.visitors(assigned_to_user_id);
CREATE INDEX IF NOT EXISTS idx_prayer_requests_user_id ON public.prayer_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_event_registrations_user_id ON public.event_registrations(user_id);

-- Create unique constraint for event registrations
CREATE UNIQUE INDEX IF NOT EXISTS idx_event_registrations_user_event ON public.event_registrations(user_id, event_id);

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, first_name, last_name, email, role, is_active)
  VALUES (
    new.id, 
    COALESCE(new.raw_user_meta_data->>'first_name', ''),
    COALESCE(new.raw_user_meta_data->>'last_name', ''),
    new.email,
    'MEMBER',
    true
  );
  
  -- Create member record
  INSERT INTO public.members (user_id, membership_date)
  VALUES (new.id, CURRENT_DATE);
  
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
