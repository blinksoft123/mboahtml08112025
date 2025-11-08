-- Add role column to profiles table for admin access control
ALTER TABLE profiles ADD COLUMN role VARCHAR(20) DEFAULT 'user' NOT NULL;

-- Create index for role filtering
CREATE INDEX idx_profiles_role ON profiles(role);

-- Comment for clarity
COMMENT ON COLUMN profiles.role IS 'User role: user or admin. Controls access to admin dashboard.';
