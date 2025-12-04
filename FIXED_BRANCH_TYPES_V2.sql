-- =====================================================
-- FIXED VERSION: Complete branch type conversion
-- This version uses plain SQL for constraint dropping
-- Run this ONCE in your Supabase SQL Editor
-- =====================================================

-- ========================================
-- PART 1: Drop ALL foreign key constraints (plain SQL)
-- ========================================

-- Drop users foreign keys
ALTER TABLE IF EXISTS users DROP CONSTRAINT IF EXISTS users_branchId_fkey;
ALTER TABLE IF EXISTS users DROP CONSTRAINT IF EXISTS users_branchid_fkey;
ALTER TABLE IF EXISTS users DROP CONSTRAINT IF EXISTS "users_branchId_fkey";

-- Drop households foreign keys
ALTER TABLE IF EXISTS households DROP CONSTRAINT IF EXISTS households_branchId_fkey;
ALTER TABLE IF EXISTS households DROP CONSTRAINT IF EXISTS households_branchid_fkey;
ALTER TABLE IF EXISTS households DROP CONSTRAINT IF EXISTS "households_branchId_fkey";

-- Drop members foreign keys
ALTER TABLE IF EXISTS members DROP CONSTRAINT IF EXISTS members_branchId_fkey;
ALTER TABLE IF EXISTS members DROP CONSTRAINT IF EXISTS members_branchid_fkey;
ALTER TABLE IF EXISTS members DROP CONSTRAINT IF EXISTS "members_branchId_fkey";

-- Drop attendances foreign keys
ALTER TABLE IF EXISTS attendances DROP CONSTRAINT IF EXISTS attendances_branchId_fkey;
ALTER TABLE IF EXISTS attendances DROP CONSTRAINT IF EXISTS attendances_branchid_fkey;
ALTER TABLE IF EXISTS attendances DROP CONSTRAINT IF EXISTS "attendances_branchId_fkey";

-- Drop givings foreign keys
ALTER TABLE IF EXISTS givings DROP CONSTRAINT IF EXISTS givings_branchId_fkey;
ALTER TABLE IF EXISTS givings DROP CONSTRAINT IF EXISTS givings_branchid_fkey;
ALTER TABLE IF EXISTS givings DROP CONSTRAINT IF EXISTS "givings_branchId_fkey";

-- Drop events foreign keys
ALTER TABLE IF EXISTS events DROP CONSTRAINT IF EXISTS events_branchId_fkey;
ALTER TABLE IF EXISTS events DROP CONSTRAINT IF EXISTS events_branchid_fkey;
ALTER TABLE IF EXISTS events DROP CONSTRAINT IF EXISTS "events_branchId_fkey";

-- Drop follow_ups foreign keys
ALTER TABLE IF EXISTS follow_ups DROP CONSTRAINT IF EXISTS follow_ups_branchId_fkey;
ALTER TABLE IF EXISTS follow_ups DROP CONSTRAINT IF EXISTS follow_ups_branchid_fkey;
ALTER TABLE IF EXISTS follow_ups DROP CONSTRAINT IF EXISTS "follow_ups_branchId_fkey";

-- Drop communications foreign keys
ALTER TABLE IF EXISTS communications DROP CONSTRAINT IF EXISTS communications_branchId_fkey;
ALTER TABLE IF EXISTS communications DROP CONSTRAINT IF EXISTS communications_branchid_fkey;
ALTER TABLE IF EXISTS communications DROP CONSTRAINT IF EXISTS "communications_branchId_fkey";

-- Drop profiles foreign keys
ALTER TABLE IF EXISTS profiles DROP CONSTRAINT IF EXISTS profiles_branch_id_fkey;
ALTER TABLE IF EXISTS profiles DROP CONSTRAINT IF EXISTS "profiles_branch_id_fkey";

-- ========================================
-- PART 2: Convert branches.id to uuid
-- ========================================
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'branches' AND column_name = 'id' AND data_type = 'text'
  ) THEN
    ALTER TABLE branches 
      ALTER COLUMN id TYPE uuid 
      USING CASE 
        WHEN id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' 
        THEN id::uuid 
        ELSE gen_random_uuid() 
      END;
    RAISE NOTICE 'Converted branches.id from text to uuid';
  ELSE
    RAISE NOTICE 'branches.id is already uuid or does not exist';
  END IF;
END $$;

-- ========================================
-- PART 3: Convert all branchId columns to uuid
-- ========================================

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

-- Convert profiles.branch_id (snake_case)
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'branch_id' AND data_type = 'text'
  ) THEN
    ALTER TABLE profiles 
      ALTER COLUMN branch_id TYPE uuid 
      USING CASE 
        WHEN branch_id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' 
        THEN branch_id::uuid 
        ELSE gen_random_uuid() 
      END;
    RAISE NOTICE 'Converted profiles.branch_id to uuid';
  END IF;
END $$;

-- ========================================
-- PART 4: Recreate all foreign key constraints
-- ========================================

-- Recreate users foreign key
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'users') THEN
    EXECUTE 'ALTER TABLE users ADD CONSTRAINT users_branchId_fkey FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE';
    RAISE NOTICE 'Created users.branchId foreign key';
  END IF;
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'users.branchId foreign key already exists';
END $$;

-- Recreate households foreign key
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'households') THEN
    EXECUTE 'ALTER TABLE households ADD CONSTRAINT households_branchId_fkey FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE';
    RAISE NOTICE 'Created households.branchId foreign key';
  END IF;
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'households.branchId foreign key already exists';
END $$;

-- Recreate members foreign key
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'members') THEN
    EXECUTE 'ALTER TABLE members ADD CONSTRAINT members_branchId_fkey FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE';
    RAISE NOTICE 'Created members.branchId foreign key';
  END IF;
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'members.branchId foreign key already exists';
END $$;

-- Recreate attendances foreign key
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'attendances') THEN
    EXECUTE 'ALTER TABLE attendances ADD CONSTRAINT attendances_branchId_fkey FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE';
    RAISE NOTICE 'Created attendances.branchId foreign key';
  END IF;
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'attendances.branchId foreign key already exists';
END $$;

-- Recreate givings foreign key
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'givings') THEN
    EXECUTE 'ALTER TABLE givings ADD CONSTRAINT givings_branchId_fkey FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE';
    RAISE NOTICE 'Created givings.branchId foreign key';
  END IF;
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'givings.branchId foreign key already exists';
END $$;

-- Recreate events foreign key
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'events') THEN
    EXECUTE 'ALTER TABLE events ADD CONSTRAINT events_branchId_fkey FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE';
    RAISE NOTICE 'Created events.branchId foreign key';
  END IF;
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'events.branchId foreign key already exists';
END $$;

-- Recreate follow_ups foreign key
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'follow_ups') THEN
    EXECUTE 'ALTER TABLE follow_ups ADD CONSTRAINT follow_ups_branchId_fkey FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE';
    RAISE NOTICE 'Created follow_ups.branchId foreign key';
  END IF;
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'follow_ups.branchId foreign key already exists';
END $$;

-- Recreate communications foreign key
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'communications') THEN
    EXECUTE 'ALTER TABLE communications ADD CONSTRAINT communications_branchId_fkey FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE';
    RAISE NOTICE 'Created communications.branchId foreign key';
  END IF;
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'communications.branchId foreign key already exists';
END $$;

-- Recreate profiles foreign key
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'profiles') THEN
    EXECUTE 'ALTER TABLE profiles ADD CONSTRAINT profiles_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE SET NULL';
    RAISE NOTICE 'Created profiles.branch_id foreign key';
  END IF;
EXCEPTION WHEN duplicate_object THEN
  RAISE NOTICE 'profiles.branch_id foreign key already exists';
END $$;

-- ========================================
-- PART 5: Verification
-- ========================================
SELECT '========================================' as separator;
SELECT '=== VERIFICATION RESULTS ===' as status;
SELECT '========================================' as separator;

-- Show branches.id type
SELECT 
  'branches.id type' as check_name,
  data_type as result
FROM information_schema.columns
WHERE table_name = 'branches' AND column_name = 'id';

-- Show all branchId column types
SELECT 
  table_name || '.' || column_name as column_name,
  data_type
FROM information_schema.columns
WHERE column_name IN ('branchId', 'branch_id')
  AND table_schema = 'public'
ORDER BY table_name;

-- Count foreign key constraints
SELECT 
  'Total foreign key constraints created' as check_name,
  COUNT(*) as result
FROM information_schema.table_constraints
WHERE constraint_type = 'FOREIGN KEY' 
  AND constraint_name LIKE '%branch%'
  AND table_schema = 'public';

-- List all foreign key constraints
SELECT 
  tc.table_name,
  tc.constraint_name,
  kcu.column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY' 
  AND kcu.column_name IN ('branchId', 'branch_id')
  AND tc.table_schema = 'public'
ORDER BY tc.table_name;

SELECT '========================================' as separator;
SELECT '✅ Fix completed successfully!' as final_status;
SELECT '========================================' as separator;
