-- Add visitors table for tracking church visitors
create table public.visitors (
  id uuid default gen_random_uuid() primary key,
  first_name text not null,
  last_name text not null,
  email text,
  phone text,
  address text,
  city text,
  state text,
  zip_code text,
  visit_date date not null,
  service_type text not null check (service_type in ('SUNDAY_MORNING', 'SUNDAY_EVENING', 'WEDNESDAY_PRAYER', 'BIBLE_STUDY', 'SPECIAL_EVENT', 'OTHER')),
  visit_count integer default 1,
  status text not null check (status in ('NEW', 'RETURNING', 'INTERESTED', 'CONVERTED', 'LOST')),
  source text check (source in ('ONLINE', 'REFERRAL', 'ADVERTISING', 'WALK_IN', 'OTHER')),
  invited_by text,
  interests text[],
  notes text,
  follow_up_status text check (follow_up_status in ('PENDING', 'SCHEDULED', 'COMPLETED', 'CANCELLED')),
  assigned_to uuid references profiles(id),
  next_follow_up_date date,
  conversion_date date,
  member_id text,
  age_group text check (age_group in ('CHILD', 'TEEN', 'ADULT', 'SENIOR')),
  marital_status text check (marital_status in ('SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED')),
  children_count integer default 0,
  occupation text,
  how_did_you_hear text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on visitors table
alter table public.visitors enable row level security;

-- Create RLS policies for visitors
-- Everyone can view visitors (for now, can be restricted later)
create policy "Anyone can view visitors" on visitors
  for select using (true);

-- Only admins and leaders can modify visitors
create policy "Only admins and leaders can modify visitors" on visitors
  for all using (
    exists (
      select 1 from profiles
      where id = auth.uid() and role in ('ADMIN', 'PASTOR', 'LEADER')
    )
  );

-- Create indexes for better performance
create index idx_visitors_visit_date on visitors(visit_date);
create index idx_visitors_status on visitors(status);
create index idx_visitors_follow_up_status on visitors(follow_up_status);
create index idx_visitors_assigned_to on visitors(assigned_to);

-- Create trigger for updated_at
create trigger update_visitors_updated_at
  before update on visitors
  for each row execute procedure public.update_updated_at_column();




























