-- Member Portal Database Schema
-- This script creates tables for member portal features

-- Create prayer_requests table
CREATE TABLE IF NOT EXISTS public.prayer_requests (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    member_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100),
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'answered', 'closed')),
    is_anonymous BOOLEAN DEFAULT FALSE,
    response TEXT,
    responded_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create event_registrations table
CREATE TABLE IF NOT EXISTS public.event_registrations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    member_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    registration_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status VARCHAR(20) DEFAULT 'registered' CHECK (status IN ('registered', 'cancelled', 'attended', 'no_show')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(event_id, member_id)
);

-- Create giving table (if not exists)
CREATE TABLE IF NOT EXISTS public.giving (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    member_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'GHS',
    category VARCHAR(100) DEFAULT 'offering',
    payment_method VARCHAR(50) DEFAULT 'cash',
    giving_date DATE NOT NULL,
    transaction_reference VARCHAR(255),
    is_recurring BOOLEAN DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create events table (if not exists)
CREATE TABLE IF NOT EXISTS public.events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE,
    location VARCHAR(255),
    max_attendees INTEGER,
    registration_required BOOLEAN DEFAULT FALSE,
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'cancelled', 'completed')),
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add additional columns to profiles table for member registration
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS gender VARCHAR(20),
ADD COLUMN IF NOT EXISTS employer VARCHAR(255),
ADD COLUMN IF NOT EXISTS work_phone VARCHAR(20),
ADD COLUMN IF NOT EXISTS emergency_relationship VARCHAR(100),
ADD COLUMN IF NOT EXISTS previous_church TEXT,
ADD COLUMN IF NOT EXISTS how_did_you_hear VARCHAR(100),
ADD COLUMN IF NOT EXISTS baptism_status VARCHAR(50),
ADD COLUMN IF NOT EXISTS baptism_date DATE,
ADD COLUMN IF NOT EXISTS membership_interest VARCHAR(100),
ADD COLUMN IF NOT EXISTS member_type VARCHAR(50) DEFAULT 'member',
ADD COLUMN IF NOT EXISTS country VARCHAR(100) DEFAULT 'Ghana';

-- Add additional columns to members table for member registration
ALTER TABLE public.members 
ADD COLUMN IF NOT EXISTS gender VARCHAR(20),
ADD COLUMN IF NOT EXISTS employer VARCHAR(255),
ADD COLUMN IF NOT EXISTS work_phone VARCHAR(20),
ADD COLUMN IF NOT EXISTS emergency_relationship VARCHAR(100),
ADD COLUMN IF NOT EXISTS previous_church TEXT,
ADD COLUMN IF NOT EXISTS how_did_you_hear VARCHAR(100),
ADD COLUMN IF NOT EXISTS baptism_status VARCHAR(50),
ADD COLUMN IF NOT EXISTS baptism_date DATE,
ADD COLUMN IF NOT EXISTS membership_interest VARCHAR(100),
ADD COLUMN IF NOT EXISTS member_type VARCHAR(50) DEFAULT 'member',
ADD COLUMN IF NOT EXISTS country VARCHAR(100) DEFAULT 'Ghana';

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_prayer_requests_member_id ON public.prayer_requests(member_id);
CREATE INDEX IF NOT EXISTS idx_prayer_requests_status ON public.prayer_requests(status);
CREATE INDEX IF NOT EXISTS idx_event_registrations_event_id ON public.event_registrations(event_id);
CREATE INDEX IF NOT EXISTS idx_event_registrations_member_id ON public.event_registrations(member_id);
CREATE INDEX IF NOT EXISTS idx_giving_member_id ON public.giving(member_id);
CREATE INDEX IF NOT EXISTS idx_giving_date ON public.giving(giving_date);
CREATE INDEX IF NOT EXISTS idx_events_start_date ON public.events(start_date);
CREATE INDEX IF NOT EXISTS idx_events_status ON public.events(status);

-- Enable Row Level Security (RLS)
ALTER TABLE public.prayer_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.giving ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

-- RLS Policies for prayer_requests
CREATE POLICY "Users can view their own prayer requests" ON public.prayer_requests
    FOR SELECT USING (auth.uid() = member_id);

CREATE POLICY "Users can insert their own prayer requests" ON public.prayer_requests
    FOR INSERT WITH CHECK (auth.uid() = member_id);

CREATE POLICY "Users can update their own prayer requests" ON public.prayer_requests
    FOR UPDATE USING (auth.uid() = member_id);

CREATE POLICY "Users can delete their own prayer requests" ON public.prayer_requests
    FOR DELETE USING (auth.uid() = member_id);

-- RLS Policies for event_registrations
CREATE POLICY "Users can view their own event registrations" ON public.event_registrations
    FOR SELECT USING (auth.uid() = member_id);

CREATE POLICY "Users can insert their own event registrations" ON public.event_registrations
    FOR INSERT WITH CHECK (auth.uid() = member_id);

CREATE POLICY "Users can update their own event registrations" ON public.event_registrations
    FOR UPDATE USING (auth.uid() = member_id);

CREATE POLICY "Users can delete their own event registrations" ON public.event_registrations
    FOR DELETE USING (auth.uid() = member_id);

-- RLS Policies for giving
CREATE POLICY "Users can view their own giving records" ON public.giving
    FOR SELECT USING (auth.uid() = member_id);

CREATE POLICY "Users can insert their own giving records" ON public.giving
    FOR INSERT WITH CHECK (auth.uid() = member_id);

-- RLS Policies for events (public read, admin write)
CREATE POLICY "Anyone can view published events" ON public.events
    FOR SELECT USING (status = 'published');

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_prayer_requests_updated_at 
    BEFORE UPDATE ON public.prayer_requests 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_event_registrations_updated_at 
    BEFORE UPDATE ON public.event_registrations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_giving_updated_at 
    BEFORE UPDATE ON public.giving 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at 
    BEFORE UPDATE ON public.events 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample events
INSERT INTO public.events (title, description, start_date, end_date, location, max_attendees, registration_required, status) VALUES
('Sunday Morning Service', 'Weekly Sunday morning worship service', '2024-01-07 09:00:00+00', '2024-01-07 12:00:00+00', 'Main Sanctuary', 500, true, 'published'),
('Bible Study', 'Weekly Bible study session', '2024-01-10 19:00:00+00', '2024-01-10 21:00:00+00', 'Fellowship Hall', 50, true, 'published'),
('Youth Meeting', 'Monthly youth gathering', '2024-01-15 18:00:00+00', '2024-01-15 20:00:00+00', 'Youth Center', 100, true, 'published'),
('Prayer Meeting', 'Weekly prayer and intercession', '2024-01-12 19:00:00+00', '2024-01-12 21:00:00+00', 'Prayer Room', 30, false, 'published')
ON CONFLICT DO NOTHING;

-- Insert sample giving records (for testing)
INSERT INTO public.giving (member_id, amount, category, payment_method, giving_date, notes) 
SELECT 
    p.id,
    ROUND((RANDOM() * 1000 + 50)::numeric, 2),
    CASE (RANDOM() * 4)::int
        WHEN 0 THEN 'tithe'
        WHEN 1 THEN 'offering'
        WHEN 2 THEN 'building'
        WHEN 3 THEN 'missions'
        ELSE 'special'
    END,
    CASE (RANDOM() * 3)::int
        WHEN 0 THEN 'cash'
        WHEN 1 THEN 'card'
        ELSE 'mobile_money'
    END,
    CURRENT_DATE - (RANDOM() * 365)::int,
    'Sample giving record'
FROM public.profiles p
WHERE p.id IS NOT NULL
LIMIT 10
ON CONFLICT DO NOTHING;

-- Grant necessary permissions
GRANT ALL ON public.prayer_requests TO authenticated;
GRANT ALL ON public.event_registrations TO authenticated;
GRANT ALL ON public.giving TO authenticated;
GRANT SELECT ON public.events TO authenticated;

-- Enable real-time for new tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.prayer_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE public.event_registrations;
ALTER PUBLICATION supabase_realtime ADD TABLE public.giving;
ALTER PUBLICATION supabase_realtime ADD TABLE public.events;
