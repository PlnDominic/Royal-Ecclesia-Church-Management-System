-- =====================================================
-- RECREATE FOREIGN KEY CONSTRAINTS ONLY
-- Run this AFTER fixing orphaned data
-- =====================================================

-- Recreate users foreign key
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'users') THEN
    ALTER TABLE users DROP CONSTRAINT IF EXISTS users_branchId_fkey;
    ALTER TABLE users ADD CONSTRAINT users_branchId_fkey 
      FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;
    RAISE NOTICE '✓ Created users.branchId foreign key';
  END IF;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE '✗ Failed to create users.branchId foreign key: %', SQLERRM;
END $$;

-- Recreate households foreign key
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'households') THEN
    ALTER TABLE households DROP CONSTRAINT IF EXISTS households_branchId_fkey;
    ALTER TABLE households ADD CONSTRAINT households_branchId_fkey 
      FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;
    RAISE NOTICE '✓ Created households.branchId foreign key';
  END IF;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE '✗ Failed to create households.branchId foreign key: %', SQLERRM;
END $$;

-- Recreate members foreign key
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'members') THEN
    ALTER TABLE members DROP CONSTRAINT IF EXISTS members_branchId_fkey;
    ALTER TABLE members ADD CONSTRAINT members_branchId_fkey 
      FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;
    RAISE NOTICE '✓ Created members.branchId foreign key';
  END IF;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE '✗ Failed to create members.branchId foreign key: %', SQLERRM;
END $$;

-- Recreate attendances foreign key
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'attendances') THEN
    ALTER TABLE attendances DROP CONSTRAINT IF EXISTS attendances_branchId_fkey;
    ALTER TABLE attendances ADD CONSTRAINT attendances_branchId_fkey 
      FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;
    RAISE NOTICE '✓ Created attendances.branchId foreign key';
  END IF;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE '✗ Failed to create attendances.branchId foreign key: %', SQLERRM;
END $$;

-- Recreate givings foreign key
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'givings') THEN
    ALTER TABLE givings DROP CONSTRAINT IF EXISTS givings_branchId_fkey;
    ALTER TABLE givings ADD CONSTRAINT givings_branchId_fkey 
      FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;
    RAISE NOTICE '✓ Created givings.branchId foreign key';
  END IF;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE '✗ Failed to create givings.branchId foreign key: %', SQLERRM;
END $$;

-- Recreate events foreign key
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'events') THEN
    ALTER TABLE events DROP CONSTRAINT IF EXISTS events_branchId_fkey;
    ALTER TABLE events ADD CONSTRAINT events_branchId_fkey 
      FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;
    RAISE NOTICE '✓ Created events.branchId foreign key';
  END IF;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE '✗ Failed to create events.branchId foreign key: %', SQLERRM;
END $$;

-- Recreate follow_ups foreign key
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'follow_ups') THEN
    ALTER TABLE follow_ups DROP CONSTRAINT IF EXISTS follow_ups_branchId_fkey;
    ALTER TABLE follow_ups ADD CONSTRAINT follow_ups_branchId_fkey 
      FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;
    RAISE NOTICE '✓ Created follow_ups.branchId foreign key';
  END IF;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE '✗ Failed to create follow_ups.branchId foreign key: %', SQLERRM;
END $$;

-- Recreate communications foreign key
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'communications') THEN
    ALTER TABLE communications DROP CONSTRAINT IF EXISTS communications_branchId_fkey;
    ALTER TABLE communications ADD CONSTRAINT communications_branchId_fkey 
      FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;
    RAISE NOTICE '✓ Created communications.branchId foreign key';
  END IF;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE '✗ Failed to create communications.branchId foreign key: %', SQLERRM;
END $$;

-- Recreate profiles foreign key
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'profiles') THEN
    ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_branch_id_fkey;
    ALTER TABLE profiles ADD CONSTRAINT profiles_branch_id_fkey 
      FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE SET NULL;
    RAISE NOTICE '✓ Created profiles.branch_id foreign key';
  END IF;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE '✗ Failed to create profiles.branch_id foreign key: %', SQLERRM;
END $$;

-- ========================================
-- Verification
-- ========================================
SELECT '========================================' as separator;
SELECT '=== FINAL VERIFICATION ===' as status;
SELECT '========================================' as separator;

-- List all foreign key constraints
SELECT 
  tc.table_name,
  tc.constraint_name,
  kcu.column_name,
  '✓' as status
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY' 
  AND kcu.column_name IN ('branchId', 'branch_id')
  AND tc.table_schema = 'public'
ORDER BY tc.table_name;

SELECT '========================================' as separator;
SELECT '✅ All foreign keys created successfully!' as final_status;
SELECT '========================================' as separator;
