-- Fix visitors table foreign key relationships
-- This script adds the missing foreign key constraint for assigned_to field

-- First, add the assigned_to_user_id column if it doesn't exist
ALTER TABLE public.visitors 
ADD COLUMN IF NOT EXISTS assigned_to_user_id uuid REFERENCES public.profiles(id);

-- Update existing assigned_to text values to use the new foreign key
-- This will need to be done manually for existing data
-- For now, we'll just add the column and let the application handle the data

-- Create index for the foreign key
CREATE INDEX IF NOT EXISTS idx_visitors_assigned_to_user_id ON public.visitors(assigned_to_user_id);

-- Update the visitors table to make assigned_to_user_id the primary reference
-- and keep assigned_to as a text field for backward compatibility
ALTER TABLE public.visitors 
ALTER COLUMN assigned_to DROP NOT NULL;

-- Add a check constraint to ensure either assigned_to or assigned_to_user_id is provided
-- (This is optional, you can remove if not needed)
-- ALTER TABLE public.visitors 
-- ADD CONSTRAINT check_assigned_to 
-- CHECK (assigned_to IS NOT NULL OR assigned_to_user_id IS NOT NULL);




























