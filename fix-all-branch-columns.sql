-- =====================================================
-- COMPREHENSIVE FIX: Convert ALL branchId columns to uuid
-- Run this AFTER running fix-profiles-branch-type-mismatch.sql
-- =====================================================

-- Step 1: Drop ALL foreign key constraints referencing branches
DO $$ 
BEGIN
  -- Drop all branch-related foreign key constraints
  EXECUTE 'ALTER TABLE IF EXISTS users DROP CONSTRAINT IF EXISTS users_branchId_fkey';
  EXECUTE 'ALTER TABLE IF EXISTS households DROP CONSTRAINT IF EXISTS households_branchId_fkey';
  EXECUTE 'ALTER TABLE IF EXISTS members DROP CONSTRAINT IF EXISTS members_branchId_fkey';
  EXECUTE 'ALTER TABLE IF EXISTS attendances DROP CONSTRAINT IF EXISTS attendances_branchId_fkey';
  EXECUTE 'ALTER TABLE IF EXISTS givings DROP CONSTRAINT IF EXISTS givings_branchId_fkey';
  EXECUTE 'ALTER TABLE IF EXISTS events DROP CONSTRAINT IF EXISTS events_branchId_fkey';
  EXECUTE 'ALTER TABLE IF EXISTS follow_ups DROP CONSTRAINT IF EXISTS follow_ups_branchId_fkey';
  EXECUTE 'ALTER TABLE IF EXISTS communications DROP CONSTRAINT IF EXISTS communications_branchId_fkey';
  EXECUTE 'ALTER TABLE IF EXISTS profiles DROP CONSTRAINT IF EXISTS profiles_branch_id_fkey';
  
  RAISE NOTICE 'Step 1: Dropped all foreign key constraints';
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Note: Some constraints may not exist - continuing...';
END $$;

-- Step 2: Convert branchId columns from TEXT to uuid
-- This handles both valid UUIDs and generates new ones for invalid values

-- Convert users.branchId
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'branchId' AND data_type = 'text'
  ) THEN
    ALTER TABLE users 
      ALTER COLUMN "branchId" TYPE uuid 
      USING CASE 
        WHEN "branchId" ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' 
        THEN "branchId"::uuid 
        ELSE gen_random_uuid() 
      END;
    RAISE NOTICE 'Converted users.branchId to uuid';
  END IF;
END $$;

-- Convert households.branchId
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'households' AND column_name = 'branchId' AND data_type = 'text'
  ) THEN
    ALTER TABLE households 
      ALTER COLUMN "branchId" TYPE uuid 
      USING CASE 
        WHEN "branchId" ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' 
        THEN "branchId"::uuid 
        ELSE gen_random_uuid() 
      END;
    RAISE NOTICE 'Converted households.branchId to uuid';
  END IF;
END $$;

-- Convert members.branchId
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'members' AND column_name = 'branchId' AND data_type = 'text'
  ) THEN
    ALTER TABLE members 
      ALTER COLUMN "branchId" TYPE uuid 
      USING CASE 
        WHEN "branchId" ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' 
        THEN "branchId"::uuid 
        ELSE gen_random_uuid() 
      END;
    RAISE NOTICE 'Converted members.branchId to uuid';
  END IF;
END $$;

-- Convert attendances.branchId
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'attendances' AND column_name = 'branchId' AND data_type = 'text'
  ) THEN
    ALTER TABLE attendances 
      ALTER COLUMN "branchId" TYPE uuid 
      USING CASE 
        WHEN "branchId" ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' 
        THEN "branchId"::uuid 
        ELSE gen_random_uuid() 
      END;
    RAISE NOTICE 'Converted attendances.branchId to uuid';
  END IF;
END $$;

-- Convert givings.branchId
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'givings' AND column_name = 'branchId' AND data_type = 'text'
  ) THEN
    ALTER TABLE givings 
      ALTER COLUMN "branchId" TYPE uuid 
      USING CASE 
        WHEN "branchId" ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' 
        THEN "branchId"::uuid 
        ELSE gen_random_uuid() 
      END;
    RAISE NOTICE 'Converted givings.branchId to uuid';
  END IF;
END $$;

-- Convert events.branchId
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'events' AND column_name = 'branchId' AND data_type = 'text'
  ) THEN
    ALTER TABLE events 
      ALTER COLUMN "branchId" TYPE uuid 
      USING CASE 
        WHEN "branchId" ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' 
        THEN "branchId"::uuid 
        ELSE gen_random_uuid() 
      END;
    RAISE NOTICE 'Converted events.branchId to uuid';
  END IF;
END $$;

-- Convert follow_ups.branchId
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'follow_ups' AND column_name = 'branchId' AND data_type = 'text'
  ) THEN
    ALTER TABLE follow_ups 
      ALTER COLUMN "branchId" TYPE uuid 
      USING CASE 
        WHEN "branchId" ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' 
        THEN "branchId"::uuid 
        ELSE gen_random_uuid() 
      END;
    RAISE NOTICE 'Converted follow_ups.branchId to uuid';
  END IF;
END $$;

-- Convert communications.branchId
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'communications' AND column_name = 'branchId' AND data_type = 'text'
  ) THEN
    ALTER TABLE communications 
      ALTER COLUMN "branchId" TYPE uuid 
      USING CASE 
        WHEN "branchId" ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' 
        THEN "branchId"::uuid 
        ELSE gen_random_uuid() 
      END;
    RAISE NOTICE 'Converted communications.branchId to uuid';
  END IF;
END $$;

-- Step 3: Recreate ALL foreign key constraints
DO $$ 
BEGIN
  -- Recreate constraints for tables that exist
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'users') THEN
    EXECUTE 'ALTER TABLE users ADD CONSTRAINT users_branchId_fkey FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE';
    RAISE NOTICE 'Created users.branchId foreign key';
  END IF;
  
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'households') THEN
    EXECUTE 'ALTER TABLE households ADD CONSTRAINT households_branchId_fkey FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE';
    RAISE NOTICE 'Created households.branchId foreign key';
  END IF;
  
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'members') THEN
    EXECUTE 'ALTER TABLE members ADD CONSTRAINT members_branchId_fkey FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE';
    RAISE NOTICE 'Created members.branchId foreign key';
  END IF;
  
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'attendances') THEN
    EXECUTE 'ALTER TABLE attendances ADD CONSTRAINT attendances_branchId_fkey FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE';
    RAISE NOTICE 'Created attendances.branchId foreign key';
  END IF;
  
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'givings') THEN
    EXECUTE 'ALTER TABLE givings ADD CONSTRAINT givings_branchId_fkey FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE';
    RAISE NOTICE 'Created givings.branchId foreign key';
  END IF;
  
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'events') THEN
    EXECUTE 'ALTER TABLE events ADD CONSTRAINT events_branchId_fkey FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE';
    RAISE NOTICE 'Created events.branchId foreign key';
  END IF;
  
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'follow_ups') THEN
    EXECUTE 'ALTER TABLE follow_ups ADD CONSTRAINT follow_ups_branchId_fkey FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE';
    RAISE NOTICE 'Created follow_ups.branchId foreign key';
  END IF;
  
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'communications') THEN
    EXECUTE 'ALTER TABLE communications ADD CONSTRAINT communications_branchId_fkey FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE';
    RAISE NOTICE 'Created communications.branchId foreign key';
  END IF;
  
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'profiles') THEN
    EXECUTE 'ALTER TABLE profiles ADD CONSTRAINT profiles_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE SET NULL';
    RAISE NOTICE 'Created profiles.branch_id foreign key';
  END IF;
  
  RAISE NOTICE 'Step 3: Recreated all foreign key constraints';
END $$;

-- Step 4: Verification - Show results
SELECT 
  '=== VERIFICATION RESULTS ===' as status;

-- Show branches.id type
SELECT 
  'branches.id type:' as check_name,
  data_type as result
FROM information_schema.columns
WHERE table_name = 'branches' AND column_name = 'id';

-- Show all branchId column types
SELECT 
  'Branch column types:' as check_name,
  table_name,
  column_name,
  data_type
FROM information_schema.columns
WHERE column_name IN ('branchId', 'branch_id')
  AND table_schema = 'public'
ORDER BY table_name;

-- Show all foreign key constraints
SELECT 
  'Foreign key constraints:' as check_name,
  tc.constraint_name,
  tc.table_name,
  kcu.column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY' 
  AND kcu.column_name IN ('branchId', 'branch_id')
  AND tc.table_schema = 'public'
ORDER BY tc.table_name;

SELECT 'Fix completed successfully!' as final_status;
