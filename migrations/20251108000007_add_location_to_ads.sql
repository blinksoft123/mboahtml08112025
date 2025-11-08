-- Add geolocation columns to ads table
ALTER TABLE ads ADD COLUMN IF NOT EXISTS location_address VARCHAR(255);
ALTER TABLE ads ADD COLUMN IF NOT EXISTS location_lat DECIMAL(10, 8);
ALTER TABLE ads ADD COLUMN IF NOT EXISTS location_lng DECIMAL(11, 8);

-- Create index for location queries (PostGIS would be better but using basic indexes)
CREATE INDEX IF NOT EXISTS idx_ads_location ON ads(location_lat, location_lng);
CREATE INDEX IF NOT EXISTS idx_ads_city ON ads(location_address);

-- Add comment for clarity
COMMENT ON COLUMN ads.location_address IS 'Full address of the ad listing';
COMMENT ON COLUMN ads.location_lat IS 'Latitude coordinate for ad location';
COMMENT ON COLUMN ads.location_lng IS 'Longitude coordinate for ad location';
