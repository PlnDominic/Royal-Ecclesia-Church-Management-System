-- =====================================================
-- DIAGNOSTIC: Find orphaned branch references
-- Run this to see what data needs fixing
-- =====================================================

-- Step 1: Show all branches
SELECT '=== EXISTING BRANCHES ===' as section;
SELECT id, name, code FROM branches ORDER BY name;

-- Step 2: Find users with non-existent branchId
SELECT '=== ORPHANED USERS ===' as section;
SELECT 
  u.id,
  u.email,
  u."firstName",
  u."lastName",
  u."branchId" as missing_branch_id
FROM users u
WHERE NOT EXISTS (
  SELECT 1 FROM branches b WHERE b.id = u."branchId"
);

-- Step 3: Find households with non-existent branchId
SELECT '=== ORPHANED HOUSEHOLDS ===' as section;
SELECT 
  h.id,
  h.name,
  h."branchId" as missing_branch_id
FROM households h
WHERE NOT EXISTS (
  SELECT 1 FROM branches b WHERE b.id = h."branchId"
)
LIMIT 10;

-- Step 4: Find members with non-existent branchId
SELECT '=== ORPHANED MEMBERS ===' as section;
SELECT 
  m.id,
  m."firstName",
  m."lastName",
  m."branchId" as missing_branch_id
FROM members m
WHERE NOT EXISTS (
  SELECT 1 FROM branches b WHERE b.id = m."branchId"
)
LIMIT 10;

-- Step 5: Count all orphaned records by table
SELECT '=== ORPHANED RECORDS COUNT ===' as section;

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
WHERE NOT EXISTS (SELECT 1 FROM branches b WHERE b.id = m."branchId")
UNION ALL
SELECT 
  'attendances' as table_name,
  COUNT(*) as orphaned_count
FROM attendances a
WHERE NOT EXISTS (SELECT 1 FROM branches b WHERE b.id = a."branchId")
UNION ALL
SELECT 
  'givings' as table_name,
  COUNT(*) as orphaned_count
FROM givings g
WHERE NOT EXISTS (SELECT 1 FROM branches b WHERE b.id = g."branchId")
UNION ALL
SELECT 
  'events' as table_name,
  COUNT(*) as orphaned_count
FROM events e
WHERE NOT EXISTS (SELECT 1 FROM branches b WHERE b.id = e."branchId")
UNION ALL
SELECT 
  'follow_ups' as table_name,
  COUNT(*) as orphaned_count
FROM follow_ups f
WHERE NOT EXISTS (SELECT 1 FROM branches b WHERE b.id = f."branchId")
UNION ALL
SELECT 
  'communications' as table_name,
  COUNT(*) as orphaned_count
FROM communications c
WHERE NOT EXISTS (SELECT 1 FROM branches b WHERE b.id = c."branchId");

-- Step 6: Show unique missing branch IDs
SELECT '=== UNIQUE MISSING BRANCH IDs ===' as section;
SELECT DISTINCT "branchId" as missing_branch_id
FROM users
WHERE NOT EXISTS (SELECT 1 FROM branches b WHERE b.id = users."branchId");
