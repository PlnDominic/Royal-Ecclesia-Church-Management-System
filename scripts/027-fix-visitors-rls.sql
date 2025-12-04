-- Fix visitors table and RLS policies
-- This script creates the visitors table and sets up proper RLS policies

-- First, create the visitors table if it doesn't exist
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
  assigned_to uuid,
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

-- Enable RLS on visitors table
ALTER TABLE public.visitors ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can view visitors" ON visitors;
DROP POLICY IF EXISTS "Only admins and leaders can modify visitors" ON visitors;
DROP POLICY IF EXISTS "Authenticated users can insert visitors" ON visitors;
DROP POLICY IF EXISTS "Authenticated users can update visitors" ON visitors;
DROP POLICY IF EXISTS "Authenticated users can delete visitors" ON visitors;
DROP POLICY IF EXISTS "Allow all operations on visitors" ON visitors;

-- Create permissive policies for development/testing
-- These allow any authenticated user to perform all operations
CREATE POLICY "Allow all operations on visitors" ON visitors
  FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

-- Alternative: If you want to allow anonymous access for testing
-- CREATE POLICY "Allow all operations on visitors" ON visitors
--   FOR ALL USING (true) WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_visitors_visit_date ON visitors(visit_date);
CREATE INDEX IF NOT EXISTS idx_visitors_status ON visitors(status);
CREATE INDEX IF NOT EXISTS idx_visitors_follow_up_status ON visitors(follow_up_status);
CREATE INDEX IF NOT EXISTS idx_visitors_assigned_to ON visitors(assigned_to);

-- Create a function to update the updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for updated_at
DROP TRIGGER IF EXISTS update_visitors_updated_at ON visitors;
CREATE TRIGGER update_visitors_updated_at
  BEFORE UPDATE ON visitors
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample data for testing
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

-- Verify the table was created and has data
SELECT 'Visitors table created successfully' as status;
SELECT COUNT(*) as visitor_count FROM visitors;
