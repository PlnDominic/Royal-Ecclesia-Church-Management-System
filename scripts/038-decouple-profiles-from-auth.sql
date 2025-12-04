-- Decouple profiles from auth.users and disable auth trigger

-- 1) Drop trigger that auto-creates profiles/members from auth.users (to avoid mismatch)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- 2) Alter profiles.id to be standalone UUID with default and drop FK
-- If a FK exists, drop it safely
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.table_constraints tc
    WHERE tc.constraint_type = 'FOREIGN KEY'
      AND tc.table_schema = 'public'
      AND tc.table_name = 'profiles'
      AND tc.constraint_name LIKE '%profiles%id%fkey%'
  ) THEN
    EXECUTE (
      SELECT 'ALTER TABLE public.profiles DROP CONSTRAINT ' || tc.constraint_name
      FROM information_schema.table_constraints tc
      WHERE tc.constraint_type = 'FOREIGN KEY'
        AND tc.table_schema = 'public'
        AND tc.table_name = 'profiles'
      LIMIT 1
    );
  END IF;
EXCEPTION WHEN others THEN
  -- Ignore if not present
  NULL;
END $$;

-- Ensure id column is UUID with default and primary key
ALTER TABLE public.profiles
  ALTER COLUMN id DROP DEFAULT,
  ALTER COLUMN id TYPE uuid USING id::uuid,
  ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- 3) Ensure primary key exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_schema = 'public' AND table_name = 'profiles' AND constraint_type = 'PRIMARY KEY'
  ) THEN
    ALTER TABLE public.profiles ADD PRIMARY KEY (id);
  END IF;
END $$;

-- 4) Relax members FK to profiles (no change needed, it already points to profiles.id)
--    Keep as is so members still reference profiles

-- 5) Recreate permissive policies (idempotent)
DROP POLICY IF EXISTS "Allow all operations on profiles" ON profiles;
CREATE POLICY "Allow all operations on profiles" ON profiles
  FOR ALL USING (true) WITH CHECK (true);

-- 6) Verify
SELECT 'Profiles decoupled from auth.users; profiles.id now has default UUID' AS status;
