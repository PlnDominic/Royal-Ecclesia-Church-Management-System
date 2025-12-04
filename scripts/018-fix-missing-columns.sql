-- Fix missing columns in visitors and attendance tables
-- This script adds the missing columns that the application expects

-- Fix visitors table - add assigned_to_user_id column
ALTER TABLE public.visitors 
ADD COLUMN IF NOT EXISTS assigned_to_user_id uuid REFERENCES public.profiles(id);

-- Create index for the foreign key
CREATE INDEX IF NOT EXISTS idx_visitors_assigned_to_user_id ON public.visitors(assigned_to_user_id);

-- Fix attendance table - add recorded_by column
ALTER TABLE public.attendance 
ADD COLUMN IF NOT EXISTS recorded_by uuid REFERENCES public.profiles(id);

-- Create index for the foreign key
CREATE INDEX IF NOT EXISTS idx_attendance_recorded_by ON public.attendance(recorded_by);

-- Add other potentially missing columns to attendance table
ALTER TABLE public.attendance 
ADD COLUMN IF NOT EXISTS service_type text DEFAULT 'SUNDAY_SERVICE',
ADD COLUMN IF NOT EXISTS check_in_time time,
ADD COLUMN IF NOT EXISTS check_out_time time,
ADD COLUMN IF NOT EXISTS notes text;

-- Add check constraints for service_type
ALTER TABLE public.attendance 
ADD CONSTRAINT IF NOT EXISTS attendance_service_type_check 
CHECK (service_type IN ('SUNDAY_SERVICE', 'SUNDAY_EVENING', 'MIDWEEK', 'SPECIAL_EVENT'));

-- Add check constraints for status
ALTER TABLE public.attendance 
ADD CONSTRAINT IF NOT EXISTS attendance_status_check 
CHECK (status IN ('PRESENT', 'ABSENT', 'LATE', 'EXCUSED'));
