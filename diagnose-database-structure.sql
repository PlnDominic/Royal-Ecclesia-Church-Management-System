-- =====================================================
-- DIAGNOSTIC: Check current database structure
-- Run this to see what tables and column types exist
-- =====================================================

-- Step 1: List all tables
SELECT 
  '=== ALL TABLES ===' as section,
  table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

-- Step 2: Check branches table structure
SELECT 
  '=== BRANCHES TABLE ===' as section,
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'branches'
ORDER BY ordinal_position;

-- Step 3: Find ALL columns named branchId or branch_id
SELECT 
  '=== ALL BRANCH COLUMNS ===' as section,
  table_name,
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND (column_name = 'branchId' OR column_name = 'branch_id')
ORDER BY table_name, column_name;

-- Step 4: List all foreign key constraints related to branches
SELECT 
  '=== FOREIGN KEY CONSTRAINTS ===' as section,
  tc.constraint_name,
  tc.table_name,
  kcu.column_name,
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY' 
  AND (kcu.column_name LIKE '%branch%' OR ccu.column_name LIKE '%branch%')
  AND tc.table_schema = 'public'
ORDER BY tc.table_name;

-- Step 5: Check if profiles or users table exists
SELECT 
  '=== USERS/PROFILES TABLE CHECK ===' as section,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'users' AND table_schema = 'public') 
    THEN 'users table EXISTS'
    ELSE 'users table DOES NOT EXIST'
  END as users_status,
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'profiles' AND table_schema = 'public') 
    THEN 'profiles table EXISTS'
    ELSE 'profiles table DOES NOT EXIST'
  END as profiles_status;
