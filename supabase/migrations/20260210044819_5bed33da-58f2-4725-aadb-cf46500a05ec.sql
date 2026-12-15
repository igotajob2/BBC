
-- Drop election-related tables in order (respecting foreign keys)
DROP TABLE IF EXISTS election_votes CASCADE;
DROP TABLE IF EXISTS election_alerts CASCADE;
DROP TABLE IF EXISTS election_settings CASCADE;
DROP TABLE IF EXISTS election_state_results CASCADE;
DROP TABLE IF EXISTS election_candidates CASCADE;
DROP TABLE IF EXISTS election_states CASCADE;
DROP TABLE IF EXISTS elections CASCADE;

-- Drop the election_status enum
DROP TYPE IF EXISTS election_status CASCADE;

-- Add site metadata settings for weather/date/location
INSERT INTO site_settings (key, value) 
VALUES ('site_metadata', '{"city": "Washington, D.C.", "timezone": "America/New_York", "temperatureUnit": "F"}'::jsonb)
ON CONFLICT (key) DO NOTHING;
