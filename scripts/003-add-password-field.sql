-- Add password field to users table for authentication
-- This is a temporary solution for demo purposes
-- In production, you should implement proper password hashing during user creation

ALTER TABLE users ADD COLUMN IF NOT EXISTS password VARCHAR(255);

-- Update existing users with hashed passwords (demo purposes only)
-- Password: "password123" hashed with bcrypt
UPDATE users SET password = '$2a$12$LQv3c1yqBwEHFqw6FcHvAOVkBftjZppIDf.vksqNvgs6IfuYvqcxW' WHERE password IS NULL;

-- Create index for faster email lookups during authentication
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_active ON users(is_active);
