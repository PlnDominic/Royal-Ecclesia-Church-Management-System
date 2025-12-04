-- Enhanced Member Profiles Schema
-- Add profile photo support
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS profile_photo_url TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS profile_photo_alt TEXT;

-- Create family connections table
CREATE TABLE IF NOT EXISTS family_connections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  related_member_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  relationship_type TEXT NOT NULL CHECK (relationship_type IN ('spouse', 'parent', 'child', 'sibling', 'guardian', 'other')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create ministries table
CREATE TABLE IF NOT EXISTS ministries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  leader_id UUID REFERENCES profiles(id),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create member ministry involvement table
CREATE TABLE IF NOT EXISTS member_ministries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  ministry_id UUID NOT NULL REFERENCES ministries(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  start_date DATE,
  end_date DATE,
  is_active BOOLEAN DEFAULT true,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(member_id, ministry_id)
);

-- Create spiritual milestones table
CREATE TABLE IF NOT EXISTS spiritual_milestones (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  milestone_type TEXT NOT NULL CHECK (milestone_type IN ('baptism', 'membership', 'confirmation', 'marriage', 'ordination', 'other')),
  milestone_date DATE NOT NULL,
  location TEXT,
  officiant TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create skills and talents table
CREATE TABLE IF NOT EXISTS member_skills (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  skill_name TEXT NOT NULL,
  skill_category TEXT NOT NULL CHECK (skill_category IN ('music', 'teaching', 'administration', 'hospitality', 'technical', 'outreach', 'children', 'youth', 'seniors', 'other')),
  proficiency_level TEXT NOT NULL CHECK (proficiency_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
  experience_years INTEGER DEFAULT 0,
  is_available_for_ministry BOOLEAN DEFAULT true,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_family_connections_member_id ON family_connections(member_id);
CREATE INDEX IF NOT EXISTS idx_family_connections_related_member_id ON family_connections(related_member_id);
CREATE INDEX IF NOT EXISTS idx_member_ministries_member_id ON member_ministries(member_id);
CREATE INDEX IF NOT EXISTS idx_member_ministries_ministry_id ON member_ministries(ministry_id);
CREATE INDEX IF NOT EXISTS idx_spiritual_milestones_member_id ON spiritual_milestones(member_id);
CREATE INDEX IF NOT EXISTS idx_member_skills_member_id ON member_skills(member_id);

-- Enable RLS
ALTER TABLE family_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE ministries ENABLE ROW LEVEL SECURITY;
ALTER TABLE member_ministries ENABLE ROW LEVEL SECURITY;
ALTER TABLE spiritual_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE member_skills ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view family connections" ON family_connections
  FOR SELECT USING (auth.uid() = member_id OR auth.uid() = related_member_id);

CREATE POLICY "Users can insert family connections" ON family_connections
  FOR INSERT WITH CHECK (auth.uid() = member_id);

CREATE POLICY "Users can update family connections" ON family_connections
  FOR UPDATE USING (auth.uid() = member_id);

CREATE POLICY "Users can delete family connections" ON family_connections
  FOR DELETE USING (auth.uid() = member_id);

CREATE POLICY "Users can view ministries" ON ministries
  FOR SELECT USING (true);

CREATE POLICY "Users can view member ministries" ON member_ministries
  FOR SELECT USING (auth.uid() = member_id);

CREATE POLICY "Users can insert member ministries" ON member_ministries
  FOR INSERT WITH CHECK (auth.uid() = member_id);

CREATE POLICY "Users can update member ministries" ON member_ministries
  FOR UPDATE USING (auth.uid() = member_id);

CREATE POLICY "Users can delete member ministries" ON member_ministries
  FOR DELETE USING (auth.uid() = member_id);

CREATE POLICY "Users can view spiritual milestones" ON spiritual_milestones
  FOR SELECT USING (auth.uid() = member_id);

CREATE POLICY "Users can insert spiritual milestones" ON spiritual_milestones
  FOR INSERT WITH CHECK (auth.uid() = member_id);

CREATE POLICY "Users can update spiritual milestones" ON spiritual_milestones
  FOR UPDATE USING (auth.uid() = member_id);

CREATE POLICY "Users can delete spiritual milestones" ON spiritual_milestones
  FOR DELETE USING (auth.uid() = member_id);

CREATE POLICY "Users can view member skills" ON member_skills
  FOR SELECT USING (auth.uid() = member_id);

CREATE POLICY "Users can insert member skills" ON member_skills
  FOR INSERT WITH CHECK (auth.uid() = member_id);

CREATE POLICY "Users can update member skills" ON member_skills
  FOR UPDATE USING (auth.uid() = member_id);

CREATE POLICY "Users can delete member skills" ON member_skills
  FOR DELETE USING (auth.uid() = member_id);

-- Insert sample ministries
INSERT INTO ministries (name, description) VALUES
('Worship Team', 'Leading worship and music ministry'),
('Children''s Ministry', 'Teaching and caring for children'),
('Youth Ministry', 'Mentoring and discipling youth'),
('Hospitality', 'Welcoming visitors and members'),
('Technical Team', 'Audio, visual, and technical support'),
('Outreach', 'Community outreach and evangelism'),
('Prayer Team', 'Leading prayer and intercession'),
('Administration', 'Church administration and support')
ON CONFLICT DO NOTHING;
