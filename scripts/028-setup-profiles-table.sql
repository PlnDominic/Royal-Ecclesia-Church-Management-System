-- Setup profiles table for user authentication
-- This script creates the profiles table that extends auth.users

-- Create profiles table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text,
  role text DEFAULT 'MEMBER' CHECK (role IN ('ADMIN', 'PASTOR', 'LEADER', 'MEMBER')),
  branch_id uuid,
  phone text,
  date_of_birth date,
  is_active boolean DEFAULT true,
  last_login_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS on profiles table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Allow all operations on profiles" ON profiles;

-- Create permissive policies for development/testing
CREATE POLICY "Allow all operations on profiles" ON profiles
  FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

-- Alternative: If you want to allow anonymous access for testing
-- CREATE POLICY "Allow all operations on profiles" ON profiles
--   FOR ALL USING (true) WITH CHECK (true);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_is_active ON profiles(is_active);
CREATE INDEX IF NOT EXISTS idx_profiles_branch_id ON profiles(branch_id);

-- Create a function to update the updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for updated_at
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert a sample admin profile for testing
-- Note: You'll need to replace 'your-user-id-here' with an actual user ID from auth.users
-- INSERT INTO public.profiles (
--   id,
--   first_name,
--   last_name,
--   email,
--   role,
--   phone,
--   is_active
-- ) VALUES (
--   'your-user-id-here',
--   'Admin',
--   'User',
--   'admin@kadoshroyalecclesia.org',
--   'ADMIN',
--   '+233123456789',
--   true
-- ) ON CONFLICT (id) DO NOTHING;

-- Verify the table was created
SELECT 'Profiles table created successfully' as status;
SELECT COUNT(*) as profile_count FROM profiles;
