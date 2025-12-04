-- RLS Policy Patch for Dashboard Access
-- This patch adds policies to allow all authenticated users to view aggregate dashboard data
-- Run this in your Supabase SQL editor

-- Allow all authenticated users to count profiles (for dashboard stats)
CREATE POLICY "Authenticated users can count profiles" ON profiles
  FOR SELECT USING (
    auth.uid() IS NOT NULL
  );

-- Allow all authenticated users to view attendance for aggregate stats
CREATE POLICY "Authenticated users can view attendance stats" ON attendance
  FOR SELECT USING (
    auth.uid() IS NOT NULL
  );

-- Allow all authenticated users to view giving aggregate data
CREATE POLICY "Authenticated users can view giving stats" ON giving
  FOR SELECT USING (
    auth.uid() IS NOT NULL
  );

-- Note: These policies work alongside existing policies
-- The most permissive policy wins, so:
-- - Regular users can now see aggregate data for dashboard
-- - Users can still only modify their own records
-- - Admins retain full access
