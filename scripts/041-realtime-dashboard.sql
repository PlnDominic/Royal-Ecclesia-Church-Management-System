-- Real-time Dashboard Schema
-- Create service capacities table
CREATE TABLE IF NOT EXISTS service_capacities (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  service_type TEXT NOT NULL UNIQUE,
  capacity INTEGER NOT NULL DEFAULT 200,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default service capacities
INSERT INTO service_capacities (service_type, capacity) VALUES
('SUNDAY_SERVICE', 200),
('SUNDAY_MORNING', 150),
('SUNDAY_EVENING', 100),
('WEDNESDAY_PRAYER', 80),
('BIBLE_STUDY', 50),
('SPECIAL_EVENT', 300),
('OTHER', 100)
ON CONFLICT (service_type) DO NOTHING;

-- Enable RLS
ALTER TABLE service_capacities ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for service capacities
CREATE POLICY "Anyone can view service capacities" ON service_capacities
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can update service capacities" ON service_capacities
  FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert service capacities" ON service_capacities
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Enable real-time for attendance table
ALTER PUBLICATION supabase_realtime ADD TABLE attendance;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_attendance_service_date ON attendance(service_date);
CREATE INDEX IF NOT EXISTS idx_attendance_created_at ON attendance(created_at);
CREATE INDEX IF NOT EXISTS idx_attendance_service_type ON attendance(service_type);

-- Create a function to get current attendance count
CREATE OR REPLACE FUNCTION get_current_attendance()
RETURNS INTEGER AS $$
BEGIN
  RETURN (
    SELECT COUNT(*)
    FROM attendance
    WHERE service_date = CURRENT_DATE
    AND created_at >= (CURRENT_TIMESTAMP - INTERVAL '2 hours')
  );
END;
$$ LANGUAGE plpgsql;

-- Create a function to get attendance by hour
CREATE OR REPLACE FUNCTION get_attendance_by_hour()
RETURNS TABLE(hour INTEGER, count BIGINT) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    EXTRACT(HOUR FROM created_at)::INTEGER as hour,
    COUNT(*) as count
  FROM attendance
  WHERE service_date = CURRENT_DATE
  GROUP BY EXTRACT(HOUR FROM created_at)
  ORDER BY hour;
END;
$$ LANGUAGE plpgsql;
