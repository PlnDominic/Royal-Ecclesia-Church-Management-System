-- Fix branchId type mismatch: Convert text to uuid
-- Run this script in your Supabase SQL Editor

-- Step 1: Check if branches table uses uuid (it should)
-- If not, we need to convert it first
-- ALTER TABLE branches ALTER COLUMN id TYPE uuid USING id::uuid;

-- Step 2: Drop existing foreign key constraints
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_branchId_fkey;
ALTER TABLE households DROP CONSTRAINT IF EXISTS households_branchId_fkey;
ALTER TABLE attendances DROP CONSTRAINT IF EXISTS attendances_branchId_fkey;
ALTER TABLE givings DROP CONSTRAINT IF EXISTS givings_branchId_fkey;
ALTER TABLE events DROP CONSTRAINT IF EXISTS events_branchId_fkey;
ALTER TABLE follow_ups DROP CONSTRAINT IF EXISTS follow_ups_branchId_fkey;
ALTER TABLE communications DROP CONSTRAINT IF EXISTS communications_branchId_fkey;

-- Step 3: Convert branchId columns from text to uuid
-- Only run these if the columns exist and are text type

-- For users table
ALTER TABLE users 
  ALTER COLUMN "branchId" TYPE uuid 
  USING NULLIF("branchId", '')::uuid;

-- For households table (if exists)
ALTER TABLE households 
  ALTER COLUMN "branchId" TYPE uuid 
  USING NULLIF("branchId", '')::uuid;

-- For attendances table (if exists)
ALTER TABLE attendances 
  ALTER COLUMN "branchId" TYPE uuid 
  USING NULLIF("branchId", '')::uuid;

-- For givings table (if exists)
ALTER TABLE givings 
  ALTER COLUMN "branchId" TYPE uuid 
  USING NULLIF("branchId", '')::uuid;

-- For events table (if exists)
ALTER TABLE events 
  ALTER COLUMN "branchId" TYPE uuid 
  USING NULLIF("branchId", '')::uuid;

-- For follow_ups table (if exists)
ALTER TABLE follow_ups 
  ALTER COLUMN "branchId" TYPE uuid 
  USING NULLIF("branchId", '')::uuid;

-- For communications table (if exists)
ALTER TABLE communications 
  ALTER COLUMN "branchId" TYPE uuid 
  USING NULLIF("branchId", '')::uuid;

-- Step 4: Re-add foreign key constraints
ALTER TABLE users 
  ADD CONSTRAINT users_branchId_fkey 
  FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;

ALTER TABLE households 
  ADD CONSTRAINT households_branchId_fkey 
  FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;

ALTER TABLE attendances 
  ADD CONSTRAINT attendances_branchId_fkey 
  FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;

ALTER TABLE givings 
  ADD CONSTRAINT givings_branchId_fkey 
  FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;

ALTER TABLE events 
  ADD CONSTRAINT events_branchId_fkey 
  FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;

ALTER TABLE follow_ups 
  ADD CONSTRAINT follow_ups_branchId_fkey 
  FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;

ALTER TABLE communications 
  ADD CONSTRAINT communications_branchId_fkey 
  FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;

-- Step 5: Verify the changes
SELECT 
  table_name,
  column_name,
  data_type
FROM information_schema.columns
WHERE column_name = 'branchId'
ORDER BY table_name;
