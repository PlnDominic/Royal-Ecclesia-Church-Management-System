# URGENT: Quick Database Fix

## The Problem

Your project has **TWO different database schemas**:
1. ❌ `database-schema.sql` - Old SQL schema (NOT compatible with the app)
2. ✅ `prisma/schema.prisma` - **CORRECT** Prisma schema (what the app actually uses)

The app is trying to query tables defined in Prisma schema, but your database has no tables at all!

## Quick Solution (5 minutes)

### Option 1: Use Prisma to Create Tables (RECOMMENDED)

1. **Check your `.env` file has DATABASE_URL**:
   ```env
   DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.xcbrpksietgrzlkmhgut.supabase.co:5432/postgres"
   ```

2. **Push the Prisma schema to database**:
   ```bash
   npx prisma db push
   ```

   This will create all tables based on your Prisma schema.

3. **Generate Prisma Client**:
   ```bash
   npx prisma generate
   ```

4. **Verify tables were created**:
   ```bash
   npx prisma studio
   ```
   This opens a GUI where you can see all your tables.

### Option 2: Manual SQL in Supabase (if Prisma fails)

If `prisma db push` fails, go to Supabase SQL Editor and run:

```sql
-- This creates all tables from Prisma schema
-- Minimum required for dashboard to work

CREATE TABLE IF NOT EXISTS public.branches (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdBy" TEXT NOT NULL,
  "updatedBy" TEXT,
  name TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  country TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  website TEXT,
  "pastorId" TEXT NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  settings JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdBy" TEXT NOT NULL,
  "updatedBy" TEXT,
  email TEXT NOT NULL UNIQUE,
  password TEXT,
  "firstName" TEXT NOT NULL,
  "lastName" TEXT NOT NULL,
  phone TEXT,
  role TEXT NOT NULL,
  "branchId" TEXT NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "lastLoginAt" TIMESTAMP(3),
  "resetToken" TEXT UNIQUE,
  "resetTokenExpiry" TIMESTAMP(3),
  permissions JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS public.members (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdBy" TEXT NOT NULL REFERENCES users(id),
  "updatedBy" TEXT REFERENCES users(id),
  "memberNumber" TEXT NOT NULL UNIQUE,
  "firstName" TEXT NOT NULL,
  "lastName" TEXT NOT NULL,
  "middleName" TEXT,
  email TEXT,
  phone TEXT NOT NULL,
  "alternatePhone" TEXT,
  "dateOfBirth" TIMESTAMP(3),
  gender TEXT NOT NULL,
  "maritalStatus" TEXT NOT NULL,
  occupation TEXT,
  "profilePhoto" TEXT,
  notes TEXT,
  address JSONB NOT NULL,
  "emergencyContact" JSONB NOT NULL,
  status TEXT NOT NULL,
  "joinDate" TIMESTAMP(3) NOT NULL,
  "baptismDate" TIMESTAMP(3),
  "membershipClass" TIMESTAMP(3),
  skills JSONB NOT NULL,
  departments JSONB NOT NULL,
  "branchId" TEXT NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  "householdId" TEXT
);

CREATE TABLE IF NOT EXISTS public.attendances (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdBy" TEXT NOT NULL REFERENCES users(id),
  "updatedBy" TEXT,
  "memberId" TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  "eventId" TEXT NOT NULL,
  "attendanceDate" TIMESTAMP(3) NOT NULL,
  type TEXT NOT NULL,
  status TEXT NOT NULL,
  "checkInTime" TIMESTAMP(3),
  "checkOutTime" TIMESTAMP(3),
  notes TEXT,
  "branchId" TEXT NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  UNIQUE("memberId", "eventId", "attendanceDate")
);

CREATE TABLE IF NOT EXISTS public.givings (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdBy" TEXT NOT NULL REFERENCES users(id),
  "updatedBy" TEXT,
  "memberId" TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'GHS',
  category TEXT NOT NULL,
  "paymentMethod" TEXT NOT NULL,
  "transactionReference" TEXT,
  "givingDate" TIMESTAMP(3) NOT NULL,
  notes TEXT,
  "isRecurring" BOOLEAN NOT NULL DEFAULT false,
  "recurringSchedule" JSONB,
  "branchId" TEXT NOT NULL REFERENCES branches(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS public.events (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdBy" TEXT NOT NULL REFERENCES users(id),
  "updatedBy" TEXT,
  title TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL,
  "startDate" TIMESTAMP(3) NOT NULL,
  "endDate" TIMESTAMP(3) NOT NULL,
  location TEXT NOT NULL,
  "organizerId" TEXT NOT NULL REFERENCES users(id),
  "maxAttendees" INTEGER,
  "registrationRequired" BOOLEAN NOT NULL DEFAULT false,
  "registrationDeadline" TIMESTAMP(3),
  "isRecurring" BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'DRAFT',
  "recurringPattern" JSONB,
  "branchId" TEXT NOT NULL REFERENCES branches(id) ON DELETE CASCADE
);

-- Enable RLS on all tables
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendances ENABLE ROW LEVEL SECURITY;
ALTER TABLE givings ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Create basic RLS policies (allow authenticated users to read)
CREATE POLICY "Allow authenticated users to read branches" ON branches FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to read users" ON users FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to read members" ON members FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to read attendances" ON attendances FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to read givings" ON givings FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow authenticated users to read events" ON events FOR SELECT TO authenticated USING (true);
```

## After Creating Tables

### 1. Insert a default branch:

```sql
INSERT INTO branches (id, "createdAt", "updatedAt", "createdBy", "updatedBy", name, code, address, city, state, country, phone, email, "pastorId", settings)
VALUES (
  'default-branch',
  NOW(),
  NOW(),
  'system',
  NULL,
  'Main Church',
  'MAIN',
  'Main Address',
  'Accra',
  'Greater Accra',
  'Ghana',
  '+233123456789',
  'church@example.com',
  'default-pastor',
  '{}'::jsonb
);
```

### 2. Check what user ID you have:

```sql
SELECT id, email FROM auth.users;
```

### 3. Create a user record linked to your auth user:

```sql
-- Replace YOUR-AUTH-USER-ID with the ID from above
INSERT INTO users (id, "createdAt", "updatedAt", "createdBy", email, "firstName", "lastName", role, "branchId", permissions)
VALUES (
  'YOUR-AUTH-USER-ID',
  NOW(),
  NOW(),
  'system',
  'your-email@example.com',
  'Your',
  'Name',
  'SUPER_ADMIN',
  'default-branch',
  '[]'::jsonb
);
```

### 4. Create a member record:

```sql
INSERT INTO members (
  id, "createdAt", "updatedAt", "createdBy", "memberNumber", 
  "firstName", "lastName", gender, "maritalStatus", phone,
  address, "emergencyContact", status, "joinDate", 
  skills, departments, "branchId"
)
VALUES (
  'member-' || gen_random_uuid()::text,
  NOW(),
  NOW(),
  'YOUR-AUTH-USER-ID',
  'MEM001',
  'Your',
  'Name',
  'MALE',
  'SINGLE',
  '+233123456789',
  '{"street":"Main St","city":"Accra","state":"Greater Accra","country":"Ghana"}'::jsonb,
  '{"name":"Emergency Contact","phone":"+233987654321","relationship":"Spouse"}'::jsonb,
  'ACTIVE',
  NOW(),
  '[]'::jsonb,
  '[]'::jsonb,
  'default-branch'
);
```

## Check Environment Variables

Make sure your `.env` or `.env.local` has:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xcbrpksietgrzlkmhgut.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Database (for Prisma)
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.xcbrpksietgrzlkmhgut.supabase.co:5432/postgres"
```

## Test the Fix

1. **Restart your dev server**:
   ```bash
   npm run dev
   ```

2. **Clear browser cache** (Ctrl+Shift+Delete)

3. **Sign in** to your account

4. **Navigate to `/dashboard`**

5. Should see dashboard (might show zeros but no errors)

## Troubleshooting

### Still getting "table not found"?

```bash
# Check database connection
npx prisma db pull

# This should show your current database schema
# If it's empty, tables weren't created
```

### Prisma says "DATABASE_URL not found"?

Add to `.env`:
```
DATABASE_URL="postgresql://postgres:[PASSWORD]@db.xcbrpksietgrzlkmhgut.supabase.co:5432/postgres"
```

Get the password from your Supabase dashboard → Settings → Database → Connection String

### "No such user" errors?

You need to create both:
1. Auth user (via signup) 
2. User record in `users` table
3. Member record in `members` table

All three must have matching IDs.

## Summary

The core issue is that your **database is empty**. Use either:
- ✅ **Prisma**: `npx prisma db push` (fastest)
- ✅ **SQL**: Run the SQL commands above in Supabase

Then create the necessary records (branch, user, member) and restart your app.
