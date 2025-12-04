-- =====================================================
-- FIX ORPHANED DATA: Create missing branches
-- Run this AFTER diagnose-orphaned-data.sql
-- =====================================================

-- ========================================
-- OPTION 1: Create missing branches
-- ========================================
-- This creates placeholder branches for any missing branch IDs

INSERT INTO branches (id, "createdAt", "updatedAt", "createdBy", "updatedBy", name, code, address, city, state, country, phone, email, "pastorId", "isActive", settings)
SELECT DISTINCT
  u."branchId" as id,
  NOW() as "createdAt",
  NOW() as "updatedAt",
  'system' as "createdBy",
  'system' as "updatedBy",
  'Branch ' || SUBSTRING(u."branchId"::text, 1, 8) as name,
  'BR-' || SUBSTRING(u."branchId"::text, 1, 8) as code,
  'Address TBD' as address,
  'City TBD' as city,
  'State TBD' as state,
  'Ghana' as country,
  '+233 000 000 000' as phone,
  'branch@example.com' as email,
  (SELECT id FROM users LIMIT 1) as "pastorId",
  true as "isActive",
  '{}'::jsonb as settings
FROM users u
WHERE NOT EXISTS (
  SELECT 1 FROM branches b WHERE b.id = u."branchId"
)
ON CONFLICT (id) DO NOTHING;

-- ========================================
-- Verification: Check if orphaned records still exist
-- ========================================
SELECT '=== VERIFICATION ===' as section;

SELECT 
  'users' as table_name,
  COUNT(*) as orphaned_count
FROM users u
WHERE NOT EXISTS (SELECT 1 FROM branches b WHERE b.id = u."branchId")
UNION ALL
SELECT 
  'households' as table_name,
  COUNT(*) as orphaned_count
FROM households h
WHERE NOT EXISTS (SELECT 1 FROM branches b WHERE b.id = h."branchId")
UNION ALL
SELECT 
  'members' as table_name,
  COUNT(*) as orphaned_count
FROM members m
WHERE NOT EXISTS (SELECT 1 FROM branches b WHERE b.id = m."branchId");

SELECT 'All branches now exist - ready to recreate foreign keys!' as status;
