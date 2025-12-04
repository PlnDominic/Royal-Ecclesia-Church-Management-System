-- Comprehensive fix for all missing columns and foreign key issues
-- Run this script to fix all database schema issues

-- Fix visitors table
ALTER TABLE public.visitors 
ADD COLUMN IF NOT EXISTS assigned_to_user_id uuid REFERENCES public.profiles(id);

-- Fix attendance table
ALTER TABLE public.attendance 
ADD COLUMN IF NOT EXISTS recorded_by uuid REFERENCES public.profiles(id),
ADD COLUMN IF NOT EXISTS service_type text DEFAULT 'SUNDAY_SERVICE',
ADD COLUMN IF NOT EXISTS check_in_time time,
ADD COLUMN IF NOT EXISTS check_out_time time,
ADD COLUMN IF NOT EXISTS notes text;

-- Add check constraints for attendance (drop first if they exist)
DO $$ 
BEGIN
    -- Drop constraints if they exist
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'attendance_service_type_check') THEN
        ALTER TABLE public.attendance DROP CONSTRAINT attendance_service_type_check;
    END IF;
    
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'attendance_status_check') THEN
        ALTER TABLE public.attendance DROP CONSTRAINT attendance_status_check;
    END IF;
    
    -- Add constraints
    ALTER TABLE public.attendance 
    ADD CONSTRAINT attendance_service_type_check 
    CHECK (service_type IN ('SUNDAY_SERVICE', 'SUNDAY_EVENING', 'MIDWEEK', 'SPECIAL_EVENT'));
    
    ALTER TABLE public.attendance 
    ADD CONSTRAINT attendance_status_check 
    CHECK (status IN ('PRESENT', 'ABSENT', 'LATE', 'EXCUSED'));
END $$;

-- Fix giving table - add missing columns
ALTER TABLE public.giving 
ADD COLUMN IF NOT EXISTS reference_number text,
ADD COLUMN IF NOT EXISTS notes text;

-- Fix events table - add missing columns
ALTER TABLE public.events 
ADD COLUMN IF NOT EXISTS end_date timestamp with time zone,
ADD COLUMN IF NOT EXISTS is_all_day boolean DEFAULT false;

-- Create all necessary indexes
CREATE INDEX IF NOT EXISTS idx_visitors_assigned_to_user_id ON public.visitors(assigned_to_user_id);
CREATE INDEX IF NOT EXISTS idx_attendance_recorded_by ON public.attendance(recorded_by);
CREATE INDEX IF NOT EXISTS idx_attendance_service_type ON public.attendance(service_type);
CREATE INDEX IF NOT EXISTS idx_giving_reference_number ON public.giving(reference_number);
CREATE INDEX IF NOT EXISTS idx_events_end_date ON public.events(end_date);

-- Update existing records to have default values where needed
UPDATE public.attendance 
SET service_type = 'SUNDAY_SERVICE' 
WHERE service_type IS NULL;

UPDATE public.events 
SET is_all_day = false 
WHERE is_all_day IS NULL;
