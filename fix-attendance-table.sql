-- Fix attendance table structure
-- This script ensures the attendance table exists with the correct columns

-- Drop the attendances table if it exists (backup data first if needed)
-- DROP TABLE IF EXISTS public.attendances CASCADE;

-- Create or replace the attendance table (singular) with correct structure
CREATE TABLE IF NOT EXISTS public.attendance (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  visitor_id uuid REFERENCES public.visitors(id) ON DELETE CASCADE,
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

-- If attendances table exists with data, migrate it to attendance table
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'attendances') THEN
    -- Try to migrate data if columns match
    BEGIN
      -- This is a placeholder - adjust column mappings based on actual attendances structure
      INSERT INTO public.attendance (id, user_id, service_date, service_type, status, created_at, updated_at)
      SELECT 
        id::uuid,
        COALESCE("memberId"::uuid, "createdBy"::uuid),
        COALESCE("attendanceDate"::date, "createdAt"::date),
        COALESCE("type", 'SUNDAY_SERVICE'),
        COALESCE("status", 'PRESENT'),
        "createdAt",
        COALESCE("updatedAt", "createdAt")
      FROM public.attendances
      ON CONFLICT (id) DO NOTHING;
      
      RAISE NOTICE 'Data migrated from attendances to attendance table';
    EXCEPTION
      WHEN OTHERS THEN
        RAISE NOTICE 'Could not migrate data: %', SQLERRM;
    END;
  END IF;
END $$;

-- Enable RLS
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;

-- Create permissive RLS policy for development
DROP POLICY IF EXISTS "Allow all operations on attendance" ON attendance;
CREATE POLICY "Allow all operations on attendance" ON attendance
  FOR ALL USING (true) WITH CHECK (true);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_attendance_user_id ON attendance(user_id);
CREATE INDEX IF NOT EXISTS idx_attendance_visitor_id ON attendance(visitor_id);
CREATE INDEX IF NOT EXISTS idx_attendance_service_date ON attendance(service_date);
CREATE INDEX IF NOT EXISTS idx_attendance_service_type ON attendance(service_type);
CREATE INDEX IF NOT EXISTS idx_attendance_status ON attendance(status);

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_attendance_updated_at ON attendance;
CREATE TRIGGER update_attendance_updated_at
  BEFORE UPDATE ON attendance
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Verify the structure
SELECT 'Attendance table structure verified' as status;
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_schema = 'public' AND table_name = 'attendance'
ORDER BY ordinal_position;
