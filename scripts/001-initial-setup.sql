-- Initial database setup for KRE Church Management Platform
-- This script sets up the basic database structure and security

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create custom types for better data integrity
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM (
        'SUPER_ADMIN',
        'BRANCH_ADMIN', 
        'PASTOR',
        'ASSISTANT_PASTOR',
        'DEPARTMENT_HEAD',
        'VOLUNTEER',
        'MEMBER'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE member_status AS ENUM (
        'ACTIVE',
        'INACTIVE',
        'VISITOR',
        'NEW_CONVERT',
        'TRANSFERRED',
        'DECEASED'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Enable Row Level Security on all tables
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE households ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendances ENABLE ROW LEVEL SECURITY;
ALTER TABLE givings ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE follow_ups ENABLE ROW LEVEL SECURITY;
ALTER TABLE communications ENABLE ROW LEVEL SECURITY;
ALTER TABLE communication_recipients ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for multi-tenant security
-- Users can only access data from their branch

-- Branch policies
CREATE POLICY "Users can view their own branch" ON branches
    FOR SELECT USING (id = current_setting('app.current_branch_id')::text);

-- User policies  
CREATE POLICY "Users can view users in their branch" ON users
    FOR SELECT USING (branch_id = current_setting('app.current_branch_id')::text);

-- Member policies
CREATE POLICY "Users can view members in their branch" ON members
    FOR SELECT USING (branch_id = current_setting('app.current_branch_id')::text);

CREATE POLICY "Users can insert members in their branch" ON members
    FOR INSERT WITH CHECK (branch_id = current_setting('app.current_branch_id')::text);

CREATE POLICY "Users can update members in their branch" ON members
    FOR UPDATE USING (branch_id = current_setting('app.current_branch_id')::text);

-- Attendance policies
CREATE POLICY "Users can view attendance in their branch" ON attendances
    FOR SELECT USING (branch_id = current_setting('app.current_branch_id')::text);

CREATE POLICY "Users can insert attendance in their branch" ON attendances
    FOR INSERT WITH CHECK (branch_id = current_setting('app.current_branch_id')::text);

-- Giving policies
CREATE POLICY "Users can view giving in their branch" ON givings
    FOR SELECT USING (branch_id = current_setting('app.current_branch_id')::text);

CREATE POLICY "Users can insert giving in their branch" ON givings
    FOR INSERT WITH CHECK (branch_id = current_setting('app.current_branch_id')::text);

-- Event policies
CREATE POLICY "Users can view events in their branch" ON events
    FOR SELECT USING (branch_id = current_setting('app.current_branch_id')::text);

CREATE POLICY "Users can insert events in their branch" ON events
    FOR INSERT WITH CHECK (branch_id = current_setting('app.current_branch_id')::text);

-- Follow-up policies
CREATE POLICY "Users can view follow-ups in their branch" ON follow_ups
    FOR SELECT USING (branch_id = current_setting('app.current_branch_id')::text);

CREATE POLICY "Users can insert follow-ups in their branch" ON follow_ups
    FOR INSERT WITH CHECK (branch_id = current_setting('app.current_branch_id')::text);

-- Communication policies
CREATE POLICY "Users can view communications in their branch" ON communications
    FOR SELECT USING (branch_id = current_setting('app.current_branch_id')::text);

CREATE POLICY "Users can insert communications in their branch" ON communications
    FOR INSERT WITH CHECK (branch_id = current_setting('app.current_branch_id')::text);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_members_branch_id ON members(branch_id);
CREATE INDEX IF NOT EXISTS idx_members_status ON members(status);
CREATE INDEX IF NOT EXISTS idx_members_phone ON members(phone);
CREATE INDEX IF NOT EXISTS idx_attendances_branch_id ON attendances(branch_id);
CREATE INDEX IF NOT EXISTS idx_attendances_date ON attendances(attendance_date);
CREATE INDEX IF NOT EXISTS idx_givings_branch_id ON givings(branch_id);
CREATE INDEX IF NOT EXISTS idx_givings_date ON givings(giving_date);
CREATE INDEX IF NOT EXISTS idx_events_branch_id ON events(branch_id);
CREATE INDEX IF NOT EXISTS idx_events_date ON events(start_date);
CREATE INDEX IF NOT EXISTS idx_follow_ups_branch_id ON follow_ups(branch_id);
CREATE INDEX IF NOT EXISTS idx_follow_ups_status ON follow_ups(status);
CREATE INDEX IF NOT EXISTS idx_follow_ups_due_date ON follow_ups(due_date);

-- Create audit trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply audit triggers to all tables
CREATE TRIGGER update_branches_updated_at BEFORE UPDATE ON branches FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_members_updated_at BEFORE UPDATE ON members FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_households_updated_at BEFORE UPDATE ON households FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_attendances_updated_at BEFORE UPDATE ON attendances FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_givings_updated_at BEFORE UPDATE ON givings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_follow_ups_updated_at BEFORE UPDATE ON follow_ups FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_communications_updated_at BEFORE UPDATE ON communications FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
