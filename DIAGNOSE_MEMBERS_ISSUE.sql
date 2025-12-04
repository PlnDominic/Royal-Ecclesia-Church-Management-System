-- =====================================================
-- DIAGNOSE MEMBERS LOADING ISSUE
-- Run this to see what's wrong with the database
-- =====================================================

-- Check if profiles table exists
SELECT 
  'Profiles table' as check_name,
  CASE WHEN EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'profiles'
  ) THEN 'EXISTS' ELSE 'MISSING' END as status;

-- Check profiles table structure
SELECT 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' AND table_name = 'profiles'
ORDER BY ordinal_position;

-- Check if members table exists
SELECT 
  'Members table' as check_name,
  CASE WHEN EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'members'
  ) THEN 'EXISTS' ELSE 'MISSING' END as status;

-- Check members table structure
SELECT 
  column_name, 
  data_type, 
  is_nullable
FROM information_schema.columns 
WHERE table_schema = 'public' AND table_name = 'members'
ORDER BY ordinal_position;

-- Check data counts
SELECT 
  'Data counts' as check_name,
  (SELECT COUNT(*) FROM profiles) as profiles_count,
  (SELECT COUNT(*) FROM members) as members_count;

-- Check for any error in a simple query
SELECT id, first_name, last_name, email, role 
FROM profiles 
LIMIT 5;
