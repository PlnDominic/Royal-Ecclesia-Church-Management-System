-- Kadosh Royal Ecclesia Database Schema for Supabase
-- This schema extends the default Supabase auth.users table

-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- Create branches table
create table public.branches (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  address text,
  phone text,
  email text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create profiles table (extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  first_name text not null,
  last_name text not null,
  role text default 'MEMBER' check (role in ('ADMIN', 'PASTOR', 'LEADER', 'MEMBER')),
  branch_id uuid references branches(id),
  phone text,
  date_of_birth date,
  is_active boolean default true,
  last_login_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create attendance table
create table public.attendance (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  service_date date not null,
  service_type text not null check (service_type in ('SUNDAY_SERVICE', 'WEDNESDAY_PRAYER', 'BIBLE_STUDY', 'OTHER')),
  status text not null check (status in ('PRESENT', 'ABSENT', 'LATE', 'EXCUSED')),
  notes text,
  recorded_by uuid references profiles(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create events table
create table public.events (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  event_date timestamp with time zone not null,
  end_date timestamp with time zone,
  location text,
  event_type text not null check (event_type in ('SERVICE', 'MEETING', 'CELEBRATION', 'OUTREACH', 'OTHER')),
  is_all_day boolean default false,
  created_by uuid references profiles(id) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create giving table
create table public.giving (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  amount decimal(10,2) not null check (amount > 0),
  giving_type text not null check (giving_type in ('TITHE', 'OFFERING', 'SPECIAL_OFFERING', 'DONATION')),
  payment_method text not null check (payment_method in ('CASH', 'CHECK', 'ONLINE', 'BANK_TRANSFER')),
  transaction_date date not null,
  reference_number text,
  notes text,
  recorded_by uuid references profiles(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create members table (additional member information)
create table public.members (
  id uuid default gen_random_uuid() primary key,
  profile_id uuid references profiles(id) on delete cascade not null,
  membership_date date,
  baptism_date date,
  marital_status text check (marital_status in ('SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED')),
  spouse_name text,
  children_count integer default 0,
  emergency_contact text,
  emergency_phone text,
  skills text[],
  interests text[],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Insert default branch
insert into public.branches (name, address) 
values ('Main Branch', 'Main Church Address')
on conflict do nothing;

-- Enable Row Level Security (RLS) on all tables
alter table public.branches enable row level security;
alter table public.profiles enable row level security;
alter table public.attendance enable row level security;
alter table public.events enable row level security;
alter table public.giving enable row level security;
alter table public.members enable row level security;

-- Create RLS policies

-- Branches: Everyone can view branches
create policy "Anyone can view branches" on branches
  for select using (true);

-- Only admins can modify branches
create policy "Only admins can modify branches" on branches
  for all using (
    exists (
      select 1 from profiles
      where id = auth.uid() and role = 'ADMIN'
    )
  );

-- Profiles: Users can view own profile
create policy "Users can view own profile" on profiles
  for select using (auth.uid() = id);

-- Users can update own profile
create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

-- Admins can view all profiles
create policy "Admins can view all profiles" on profiles
  for select using (
    exists (
      select 1 from profiles
      where id = auth.uid() and role = 'ADMIN'
    )
  );

-- Admins can modify all profiles
create policy "Admins can modify all profiles" on profiles
  for all using (
    exists (
      select 1 from profiles
      where id = auth.uid() and role = 'ADMIN'
    )
  );

-- Attendance: Users can view own attendance
create policy "Users can view own attendance" on attendance
  for select using (auth.uid() = user_id);

-- Admins and leaders can view all attendance
create policy "Admins and leaders can view all attendance" on attendance
  for select using (
    exists (
      select 1 from profiles
      where id = auth.uid() and role in ('ADMIN', 'PASTOR', 'LEADER')
    )
  );

-- Admins and leaders can modify attendance
create policy "Admins and leaders can modify attendance" on attendance
  for all using (
    exists (
      select 1 from profiles
      where id = auth.uid() and role in ('ADMIN', 'PASTOR', 'LEADER')
    )
  );

-- Events: Everyone can view events
create policy "Anyone can view events" on events
  for select using (true);

-- Only admins and leaders can modify events
create policy "Only admins and leaders can modify events" on events
  for all using (
    exists (
      select 1 from profiles
      where id = auth.uid() and role in ('ADMIN', 'PASTOR', 'LEADER')
    )
  );

-- Giving: Users can view own giving
create policy "Users can view own giving" on giving
  for select using (auth.uid() = user_id);

-- Admins and leaders can view all giving
create policy "Admins and leaders can view all giving" on giving
  for select using (
    exists (
      select 1 from profiles
      where id = auth.uid() and role in ('ADMIN', 'PASTOR', 'LEADER')
    )
  );

-- Only admins and leaders can modify giving
create policy "Only admins and leaders can modify giving" on giving
  for all using (
    exists (
      select 1 from profiles
      where id = auth.uid() and role in ('ADMIN', 'PASTOR', 'LEADER')
    )
  );

-- Members: Users can view own member info
create policy "Users can view own member info" on members
  for select using (auth.uid() = profile_id);

-- Users can update own member info
create policy "Users can update own member info" on members
  for update using (auth.uid() = profile_id);

-- Admins can view all member info
create policy "Admins can view all member info" on members
  for select using (
    exists (
      select 1 from profiles
      where id = auth.uid() and role = 'ADMIN'
    )
  );

-- Admins can modify all member info
create policy "Admins can modify all member info" on members
  for all using (
    exists (
      select 1 from profiles
      where id = auth.uid() and role = 'ADMIN'
    )
  );

-- Create indexes for better performance
create index idx_profiles_branch_id on profiles(branch_id);
create index idx_profiles_role on profiles(role);
create index idx_attendance_user_id on attendance(user_id);
create index idx_attendance_service_date on attendance(service_date);
create index idx_events_event_date on events(event_date);
create index idx_giving_user_id on giving(user_id);
create index idx_giving_transaction_date on giving(transaction_date);
create index idx_members_profile_id on members(profile_id);

-- Follow-ups table for member engagement tracking
create table if not exists public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_by uuid references auth.users(id) not null,
  updated_by uuid references auth.users(id),
  
  member_id uuid references public.members(profile_id) not null,
  type text not null check (type in ('visit', 'call', 'email', 'text', 'prayer', 'other')),
  priority text not null check (priority in ('low', 'medium', 'high', 'urgent')),
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed', 'cancelled')),
  assigned_to text not null,
  due_date date not null,
  completed_date date,
  description text not null,
  notes text,
  communication_channel text check (communication_channel in ('phone', 'email', 'text', 'visit', 'other')),
  branch_id uuid references public.branches(id) not null,
  related_event_id uuid references public.events(id)
);

-- Enable RLS
alter table public.follow_ups enable row level security;

-- RLS Policies for follow_ups
-- Users can view follow-ups assigned to them or created by them
create policy "Users can view assigned follow-ups" on follow_ups
  for select using (
    assigned_to = (select first_name || ' ' || last_name from profiles where id = auth.uid()) or
    created_by = auth.uid()
  );

-- Users can create follow-ups
create policy "Users can create follow-ups" on follow_ups
  for insert with check (created_by = auth.uid());

-- Users can update follow-ups assigned to them
create policy "Users can update assigned follow-ups" on follow_ups
  for update using (
    assigned_to = (select first_name || ' ' || last_name from profiles where id = auth.uid()) or
    created_by = auth.uid()
  );

-- Admins can view all follow-ups
create policy "Admins can view all follow-ups" on follow_ups
  for select using (
    exists (
      select 1 from profiles
      where id = auth.uid() and role = 'ADMIN'
    )
  );

-- Admins can modify all follow-ups
create policy "Admins can modify all follow-ups" on follow_ups
  for all using (
    exists (
      select 1 from profiles
      where id = auth.uid() and role = 'ADMIN'
    )
  );

-- Create indexes for follow_ups
create index idx_follow_ups_member_id on follow_ups(member_id);
create index idx_follow_ups_assigned_to on follow_ups(assigned_to);
create index idx_follow_ups_status on follow_ups(status);
create index idx_follow_ups_due_date on follow_ups(due_date);
create index idx_follow_ups_priority on follow_ups(priority);
create index idx_follow_ups_branch_id on follow_ups(branch_id);

-- Create function to automatically create profile when user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, first_name, last_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'first_name', ''),
    coalesce(new.raw_user_meta_data->>'last_name', '')
  );
  
  -- Also create member record
  insert into public.members (profile_id)
  values (new.id);
  
  return new;
end;
$$ language plpgsql security definer;

-- Create trigger to automatically create profile and member record
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Create function to update updated_at timestamp
create or replace function public.update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Create triggers for updated_at
create trigger update_profiles_updated_at
  before update on profiles
  for each row execute procedure public.update_updated_at_column();

create trigger update_events_updated_at
  before update on events
  for each row execute procedure public.update_updated_at_column();

create trigger update_members_updated_at
  before update on members
  for each row execute procedure public.update_updated_at_column();

-- Member intake token system
create table if not exists public.member_intake_tokens (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  email text,
  metadata jsonb,
  expires_at timestamp with time zone,
  used_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_by uuid references public.profiles(id) not null
);

create table if not exists public.member_intake_submissions (
  id uuid primary key default gen_random_uuid(),
  token_id uuid references public.member_intake_tokens(id) on delete cascade not null,
  first_name text not null,
  last_name text not null,
  email text,
  phone text,
  address text,
  city text,
  state text,
  zip_code text,
  date_of_birth date,
  marital_status text,
  occupation text,
  emergency_contact text,
  emergency_phone text,
  household_size integer,
  notes text,
  extra_data jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index if not exists idx_member_intake_tokens_created_by on member_intake_tokens(created_by);
create index if not exists idx_member_intake_tokens_token on member_intake_tokens(token);
create index if not exists idx_member_intake_submissions_token_id on member_intake_submissions(token_id);

alter table public.member_intake_tokens enable row level security;
alter table public.member_intake_submissions enable row level security;

create trigger update_member_intake_submissions_updated_at
  before update on member_intake_submissions
  for each row execute procedure public.update_updated_at_column();

create policy "Admins manage intake tokens" on member_intake_tokens
  for all using (
    exists (
      select 1 from profiles where id = auth.uid() and role = 'ADMIN'
    )
  ) with check (
    exists (
      select 1 from profiles where id = auth.uid() and role = 'ADMIN'
    )
  );

create policy "Admins manage intake submissions" on member_intake_submissions
  for all using (
    exists (
      select 1 from profiles where id = auth.uid() and role = 'ADMIN'
    )
  ) with check (
    exists (
      select 1 from profiles where id = auth.uid() and role = 'ADMIN'
    )
  );
