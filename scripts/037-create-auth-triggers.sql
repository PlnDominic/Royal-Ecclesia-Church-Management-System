-- Create Auth Triggers for Automatic Profile/Member Creation
-- This script creates triggers to automatically create profiles and members when users sign up

-- Create a function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  default_branch_id uuid;
BEGIN
  -- Get the default branch ID
  SELECT id INTO default_branch_id FROM public.branches WHERE name = 'Main Branch' LIMIT 1;
  
  -- If no default branch exists, create one
  IF default_branch_id IS NULL THEN
    INSERT INTO public.branches (name, address, phone, email)
    VALUES ('Main Branch', '123 Church Street, Accra, Ghana', '+233 123 456 789', 'info@kadoshroyalecclesia.org')
    RETURNING id INTO default_branch_id;
  END IF;

  -- Create a profile for the new user
  INSERT INTO public.profiles (
    id,
    first_name,
    last_name,
    email,
    role,
    is_active,
    branch_id
  ) VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'first_name', 'User'),
    COALESCE(NEW.raw_user_meta_data->>'last_name', 'Name'),
    NEW.email,
    'MEMBER',
    true,
    default_branch_id
  );

  -- Create a member record for the new user
  INSERT INTO public.members (
    profile_id,
    membership_date,
    marital_status,
    department
  ) VALUES (
    NEW.id,
    CURRENT_DATE,
    'SINGLE',
    'General'
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create profile and member when user signs up
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create a function to update user profile data
CREATE OR REPLACE FUNCTION public.update_user_profile(
  user_id uuid,
  first_name text,
  last_name text,
  phone text DEFAULT NULL,
  address text DEFAULT NULL,
  date_of_birth date DEFAULT NULL
)
RETURNS void AS $$
BEGIN
  UPDATE public.profiles
  SET
    first_name = update_user_profile.first_name,
    last_name = update_user_profile.last_name,
    phone = update_user_profile.phone,
    address = update_user_profile.address,
    date_of_birth = update_user_profile.date_of_birth,
    updated_at = now()
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to update member data
CREATE OR REPLACE FUNCTION public.update_member_data(
  user_id uuid,
  marital_status text DEFAULT NULL,
  emergency_contact text DEFAULT NULL,
  emergency_phone text DEFAULT NULL,
  department text DEFAULT NULL,
  skills text[] DEFAULT NULL,
  notes text DEFAULT NULL
)
RETURNS void AS $$
BEGIN
  UPDATE public.members
  SET
    marital_status = update_member_data.marital_status,
    emergency_contact = update_member_data.emergency_contact,
    emergency_phone = update_member_data.emergency_phone,
    department = update_member_data.department,
    skills = update_member_data.skills,
    notes = update_member_data.notes,
    updated_at = now()
  WHERE profile_id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON public.profiles TO authenticated;
GRANT ALL ON public.members TO authenticated;
GRANT ALL ON public.branches TO authenticated;

-- Verify the triggers were created
SELECT 'Auth triggers created successfully' as status;
SELECT 'New users will automatically get profiles and member records' as note;
