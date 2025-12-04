-- Clean and Setup Script
-- This script removes any problematic tables and creates a clean minimal setup

-- First, drop any existing problematic tables to avoid conflicts
DROP TABLE IF EXISTS public.follow_ups CASCADE;
DROP TABLE IF EXISTS public.branches CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public.members CASCADE;
DROP TABLE IF EXISTS public.events CASCADE;
DROP TABLE IF EXISTS public.attendance CASCADE;
DROP TABLE IF EXISTS public.giving CASCADE;
DROP TABLE IF EXISTS public.visitors CASCADE;

-- Drop any existing functions that might cause issues
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create ONLY the visitors table with minimal dependencies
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
  assigned_to text,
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

-- Create very permissive policy for development
CREATE POLICY "Allow all operations on visitors" ON visitors
  FOR ALL USING (true) WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX idx_visitors_visit_date ON visitors(visit_date);
CREATE INDEX idx_visitors_status ON visitors(status);
CREATE INDEX idx_visitors_follow_up_status ON visitors(follow_up_status);

-- Create a function to update the updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for updated_at
CREATE TRIGGER update_visitors_updated_at
  BEFORE UPDATE ON visitors
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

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
);

-- Verify setup
SELECT 'Clean setup completed successfully!' as status;
SELECT COUNT(*) as visitor_count FROM visitors;
SELECT 'The visitors table is ready for use!' as next_step;
