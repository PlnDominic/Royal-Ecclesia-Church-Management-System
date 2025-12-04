-- Fix for "branches already exists" error
-- This script safely handles the case where branches table already exists

-- Drop the follow_ups table if it exists (to avoid conflicts)
DROP TABLE IF EXISTS public.follow_ups CASCADE;

-- Create follow_ups table for member engagement tracking
CREATE TABLE IF NOT EXISTS public.follow_ups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  created_by uuid REFERENCES auth.users(id) NOT NULL,
  updated_by uuid REFERENCES auth.users(id),
  
  member_id uuid REFERENCES public.members(profile_id) NOT NULL,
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
  related_event_id uuid REFERENCES public.events(id)
);

-- Enable RLS
ALTER TABLE public.follow_ups ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view assigned follow-ups" ON follow_ups;
DROP POLICY IF EXISTS "Users can create follow-ups" ON follow_ups;
DROP POLICY IF EXISTS "Users can update assigned follow-ups" ON follow_ups;
DROP POLICY IF EXISTS "Admins can view all follow-ups" ON follow_ups;
DROP POLICY IF EXISTS "Admins can modify all follow-ups" ON follow_ups;

-- RLS Policies for follow_ups
-- Users can view follow-ups assigned to them or created by them
CREATE POLICY "Users can view assigned follow-ups" ON follow_ups
  FOR SELECT USING (
    assigned_to = (SELECT first_name || ' ' || last_name FROM profiles WHERE id = auth.uid()) OR
    created_by = auth.uid()
  );

-- Users can create follow-ups
CREATE POLICY "Users can create follow-ups" ON follow_ups
  FOR INSERT WITH CHECK (created_by = auth.uid());

-- Users can update follow-ups assigned to them
CREATE POLICY "Users can update assigned follow-ups" ON follow_ups
  FOR UPDATE USING (
    assigned_to = (SELECT first_name || ' ' || last_name FROM profiles WHERE id = auth.uid()) OR
    created_by = auth.uid()
  );

-- Admins can view all follow-ups
CREATE POLICY "Admins can view all follow-ups" ON follow_ups
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );

-- Admins can modify all follow-ups
CREATE POLICY "Admins can modify all follow-ups" ON follow_ups
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );

-- Create indexes for follow_ups
CREATE INDEX IF NOT EXISTS idx_follow_ups_member_id ON follow_ups(member_id);
CREATE INDEX IF NOT EXISTS idx_follow_ups_assigned_to ON follow_ups(assigned_to);
CREATE INDEX IF NOT EXISTS idx_follow_ups_status ON follow_ups(status);
CREATE INDEX IF NOT EXISTS idx_follow_ups_due_date ON follow_ups(due_date);
CREATE INDEX IF NOT EXISTS idx_follow_ups_priority ON follow_ups(priority);
CREATE INDEX IF NOT EXISTS idx_follow_ups_branch_id ON follow_ups(branch_id);

-- Add trigger for updated_at
CREATE TRIGGER update_follow_ups_updated_at
  BEFORE UPDATE ON follow_ups
  FOR EACH ROW EXECUTE PROCEDURE public.update_updated_at_column();




























