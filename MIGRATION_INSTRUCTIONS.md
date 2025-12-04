# Fix branchId Type Mismatch - Migration Instructions

## Problem
The `branchId` columns are currently `text` type, but they need to be `uuid` to match the `branches.id` column.

## Solution
Run the migration SQL script in Supabase Dashboard.

---

## Step-by-Step Instructions

### 1. Open Supabase SQL Editor
1. Go to https://supabase.com/dashboard
2. Select your project: **xcbrpksietgrzlkmhgut**
3. Click **SQL Editor** in the left sidebar
4. Click **New Query**

### 2. Copy and Paste the Migration Script

Copy the entire script from `fix-branch-id-type.sql` and paste it into the SQL Editor.

Or copy this:

```sql
-- Fix branchId type mismatch: Convert text to uuid
-- Run this script in your Supabase SQL Editor

-- Step 1: Drop existing foreign key constraints
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_branchId_fkey;
ALTER TABLE households DROP CONSTRAINT IF EXISTS households_branchId_fkey;
ALTER TABLE attendances DROP CONSTRAINT IF EXISTS attendances_branchId_fkey;
ALTER TABLE givings DROP CONSTRAINT IF EXISTS givings_branchId_fkey;
ALTER TABLE events DROP CONSTRAINT IF EXISTS events_branchId_fkey;
ALTER TABLE follow_ups DROP CONSTRAINT IF EXISTS follow_ups_branchId_fkey;
ALTER TABLE communications DROP CONSTRAINT IF EXISTS communications_branchId_fkey;

-- Step 2: Convert branchId columns from text to uuid
-- For users table
ALTER TABLE users 
  ALTER COLUMN "branchId" TYPE uuid 
  USING NULLIF("branchId", '')::uuid;

-- For households table (if exists)
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='households' AND column_name='branchId') THEN
    ALTER TABLE households 
      ALTER COLUMN "branchId" TYPE uuid 
      USING NULLIF("branchId", '')::uuid;
  END IF;
END $$;

-- For attendances table (if exists)
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='attendances' AND column_name='branchId') THEN
    ALTER TABLE attendances 
      ALTER COLUMN "branchId" TYPE uuid 
      USING NULLIF("branchId", '')::uuid;
  END IF;
END $$;

-- For givings table (if exists)
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='givings' AND column_name='branchId') THEN
    ALTER TABLE givings 
      ALTER COLUMN "branchId" TYPE uuid 
      USING NULLIF("branchId", '')::uuid;
  END IF;
END $$;

-- For events table (if exists)
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='events' AND column_name='branchId') THEN
    ALTER TABLE events 
      ALTER COLUMN "branchId" TYPE uuid 
      USING NULLIF("branchId", '')::uuid;
  END IF;
END $$;

-- For follow_ups table (if exists)
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='follow_ups' AND column_name='branchId') THEN
    ALTER TABLE follow_ups 
      ALTER COLUMN "branchId" TYPE uuid 
      USING NULLIF("branchId", '')::uuid;
  END IF;
END $$;

-- For communications table (if exists)
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='communications' AND column_name='branchId') THEN
    ALTER TABLE communications 
      ALTER COLUMN "branchId" TYPE uuid 
      USING NULLIF("branchId", '')::uuid;
  END IF;
END $$;

-- Step 3: Re-add foreign key constraints
ALTER TABLE users 
  ADD CONSTRAINT users_branchId_fkey 
  FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;

DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='households') THEN
    ALTER TABLE households 
      ADD CONSTRAINT households_branchId_fkey 
      FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;
  END IF;
END $$;

DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='attendances') THEN
    ALTER TABLE attendances 
      ADD CONSTRAINT attendances_branchId_fkey 
      FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;
  END IF;
END $$;

DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='givings') THEN
    ALTER TABLE givings 
      ADD CONSTRAINT givings_branchId_fkey 
      FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;
  END IF;
END $$;

DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='events') THEN
    ALTER TABLE events 
      ADD CONSTRAINT events_branchId_fkey 
      FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;
  END IF;
END $$;

DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='follow_ups') THEN
    ALTER TABLE follow_ups 
      ADD CONSTRAINT follow_ups_branchId_fkey 
      FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;
  END IF;
END $$;

DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name='communications') THEN
    ALTER TABLE communications 
      ADD CONSTRAINT communications_branchId_fkey 
      FOREIGN KEY ("branchId") REFERENCES branches(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Step 4: Verify the changes
SELECT 
  table_name,
  column_name,
  data_type
FROM information_schema.columns
WHERE column_name = 'branchId'
ORDER BY table_name;
```

### 3. Run the Script
1. Click the **Run** button (or press F5)
2. Wait for execution to complete
3. Check for success message
4. Review the output showing all `branchId` columns are now `uuid` type

### 4. Sync Prisma Schema
After the migration succeeds, run these commands in your terminal:

```bash
npx prisma db pull
npx prisma generate
```

---

## What This Does

1. **Drops foreign keys**: Removes existing constraints that would block the type change
2. **Converts columns**: Changes `branchId` from `text` to `uuid` in all tables
3. **Re-adds foreign keys**: Creates new constraints with correct types
4. **Verifies**: Shows all affected columns and their new types

## Expected Result

All `branchId` columns should show `data_type: uuid` in the verification query output.

---

## After Migration

Once successful, you can use Prisma normally:
- `npx prisma db push` - Push schema changes
- `npx prisma migrate dev` - Create migrations
- `npx prisma studio` - Browse data

## Troubleshooting

**If you get "column contains non-uuid data":**
- Check what data is in those columns
- You may need to clear or convert existing data first

**If tables don't exist:**
- The script handles this with conditional checks
- Only existing tables will be modified

---

**Ready to proceed!** Open Supabase SQL Editor and run the migration script.
