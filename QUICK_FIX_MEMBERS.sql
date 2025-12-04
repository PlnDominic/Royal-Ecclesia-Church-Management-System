-- =====================================================
-- QUICK FIX FOR MEMBERS PAGE LOADING ISSUE
-- =====================================================
-- This adds missing columns if they don't exist
-- =====================================================

-- Add email column to profiles if missing
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'profiles' 
      AND column_name = 'email'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN email text;
    CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
  END IF;
END $$;

-- Add address column to profiles if missing
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'profiles' 
      AND column_name = 'address'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN address text;
  END IF;
END $$;

-- Add created_at column to profiles if missing
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'profiles' 
      AND column_name = 'created_at'
  ) THEN
    ALTER TABLE public.profiles 
    ADD COLUMN created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL;
  END IF;
END $$;

-- Ensure RLS policies allow reading profiles
DROP POLICY IF EXISTS "Allow read access to profiles" ON profiles;
CREATE POLICY "Allow read access to profiles" 
  ON profiles FOR SELECT 
  USING (true);

-- Verify the fix
SELECT 
  'Fix applied!' as status,
  (SELECT COUNT(*) FROM profiles) as profiles_count,
  (SELECT COUNT(*) FROM members) as members_count;

-- Show profiles structure
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_schema = 'public' AND table_name = 'profiles'
ORDER BY ordinal_position;
