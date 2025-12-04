# Branch Type Mismatch Fix

## Problem Analysis

### What Happened
Your database has a type mismatch between the `branches.id` column and various foreign key columns that reference it:

1. **Two Different Schemas**: Your project has two different database schemas:
   - **Prisma Schema** (in `URGENT_RUN_THIS.sql`): Uses TEXT types and camelCase naming (`branchId`)
   - **Supabase Schema** (in `COMPLETE_DATABASE_SETUP.sql`): Uses uuid types and snake_case naming (`branch_id`)

2. **Type Mismatch**: 
   - `branches.id` was converted from TEXT to uuid
   - But referencing columns (`users.branchId`, `members.branchId`, etc.) remained as TEXT
   - This caused foreign key constraint errors

### Affected Tables
- `users.branchId` (TEXT → needs uuid)
- `households.branchId` (TEXT → needs uuid)
- `members.branchId` (TEXT → needs uuid)
- `attendances.branchId` (TEXT → needs uuid)
- `givings.branchId` (TEXT → needs uuid)
- `events.branchId` (TEXT → needs uuid)
- `follow_ups.branchId` (TEXT → needs uuid)
- `communications.branchId` (TEXT → needs uuid)

## Solution

### Quick Fix (Recommended)
Run this single script in your Supabase SQL Editor:

```
FINAL_FIX_BRANCH_TYPES.sql
```

This script will:
1. Drop all foreign key constraints
2. Convert `branches.id` from TEXT to uuid (if needed)
3. Convert all `branchId` columns from TEXT to uuid
4. Recreate all foreign key constraints
5. Verify the fix was successful

### Step-by-Step Alternative
If you prefer to run the fix in steps, use these scripts in order:

1. **Diagnose** (optional): `diagnose-database-structure.sql`
   - Shows current table structure and types
   - Helps verify what needs to be fixed

2. **Fix branches.id**: `fix-profiles-branch-type-mismatch.sql`
   - Converts `branches.id` from TEXT to uuid

3. **Fix all branchId columns**: `fix-all-branch-columns.sql`
   - Converts all `branchId` columns from TEXT to uuid
   - Recreates foreign key constraints

## Verification

After running the fix, the verification section will show:

✅ All branch columns should be type `uuid`
✅ All foreign key constraints should be recreated
✅ No type mismatch errors

### Expected Output
```
branches.id type: uuid
users.branchId: uuid
households.branchId: uuid
members.branchId: uuid
(etc.)

Total foreign key constraints created: 8+
```

## Prevention

To avoid this issue in the future:

1. **Choose One Schema**: Decide between Prisma or Supabase schema (not both)
2. **Consistent Types**: Always use uuid for ID columns
3. **Run Schema Once**: Don't mix schema files from different sources

## Files Created

- ✅ `FINAL_FIX_BRANCH_TYPES.sql` - Complete fix (recommended)
- ✅ `diagnose-database-structure.sql` - Diagnostic queries
- ✅ `fix-profiles-branch-type-mismatch.sql` - Fix branches.id
- ✅ `fix-all-branch-columns.sql` - Fix all branchId columns
- ✅ `BRANCH_TYPE_FIX_README.md` - This document

## Next Steps

1. Run `FINAL_FIX_BRANCH_TYPES.sql` in Supabase SQL Editor
2. Check the verification output
3. Test your application to ensure everything works
4. Consider consolidating to a single schema approach
