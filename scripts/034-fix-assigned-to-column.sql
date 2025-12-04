-- Fix assigned_to column issue
-- This script adds the missing assigned_to_user_id column to match the application expectations

-- Add the missing assigned_to_user_id column to the visitors table
ALTER TABLE public.visitors 
ADD COLUMN IF NOT EXISTS assigned_to_user_id uuid;

-- Create an index for the new column
CREATE INDEX IF NOT EXISTS idx_visitors_assigned_to_user_id ON visitors(assigned_to_user_id);

-- Update the RLS policy to ensure it's still working
DROP POLICY IF EXISTS "Allow all operations on visitors" ON visitors;
CREATE POLICY "Allow all operations on visitors" ON visitors
  FOR ALL USING (true) WITH CHECK (true);

-- Verify the column was added
SELECT 'assigned_to_user_id column added successfully' as status;
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'visitors' 
AND table_schema = 'public' 
AND column_name IN ('assigned_to', 'assigned_to_user_id')
ORDER BY column_name;
