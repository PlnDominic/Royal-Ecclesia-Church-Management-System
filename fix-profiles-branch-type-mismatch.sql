-- =====================================================
-- FIX: Convert branches.id from text to uuid
-- Run this BEFORE running COMPLETE_DATABASE_SETUP.sql
-- =====================================================

-- Step 1: Drop any existing foreign key constraints that reference branches.id
DO $$ 
BEGIN
  -- Drop constraints if they exist (ignore errors if they don't)
  EXECUTE 'ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_branch_id_fkey';
  EXECUTE 'ALTER TABLE users DROP CONSTRAINT IF EXISTS users_branchId_fkey';
  EXECUTE 'ALTER TABLE members DROP CONSTRAINT IF EXISTS members_branch_id_fkey';
EXCEPTION WHEN OTHERS THEN
  NULL; -- Ignore errors if tables don't exist
END $$;

-- Step 2: Convert branches.id from text to uuid
-- This will preserve existing UUIDs or generate new ones for invalid values
ALTER TABLE branches 
  ALTER COLUMN id TYPE uuid 
  USING CASE 
    WHEN id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' 
    THEN id::uuid 
    ELSE gen_random_uuid() 
  END;

-- Step 3: Verify the fix
SELECT 
  'branches.id converted to uuid successfully!' as status,
  (
    SELECT data_type 
    FROM information_schema.columns 
    WHERE table_name = 'branches' AND column_name = 'id'
  ) as branches_id_type,
  (
    SELECT COUNT(*) 
    FROM branches
  ) as branches_count;

-- Step 4: Show current branches
SELECT id, name FROM branches;
