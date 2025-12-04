-- =====================================================
-- FIX TYPE MISMATCH - Run this first to diagnose
-- =====================================================

-- Step 1: Check current column types
SELECT 
  table_name, 
  column_name, 
  data_type,
  udt_name
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name IN ('branches', 'profiles', 'members', 'attendance', 'giving', 'events', 'visitors')
  AND (column_name = 'id' OR column_name LIKE '%_id%')
ORDER BY table_name, ordinal_position;

-- =====================================================
-- Step 2: Check existing foreign keys
-- =====================================================
SELECT
  tc.table_name, 
  kcu.column_name, 
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name 
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
  AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
  AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
  AND tc.table_schema = 'public';
