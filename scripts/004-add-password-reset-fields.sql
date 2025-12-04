-- Add password reset fields to users table
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS "resetToken" TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS "resetTokenExpiry" TIMESTAMP;

-- Create index for reset token lookups
CREATE INDEX IF NOT EXISTS idx_users_reset_token ON users("resetToken");

-- Add password field if it doesn't exist (for existing users)
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS password TEXT;

