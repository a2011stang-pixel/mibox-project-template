-- Business configuration — Single Source of Truth
-- Never hardcode prices, zones, fees, or business rules in code.
-- Always read from this table via src/lib/config.ts.
CREATE TABLE IF NOT EXISTS business_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  description TEXT,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Feature flags for gradual rollouts and kill switches
CREATE TABLE IF NOT EXISTS feature_flags (
  key TEXT PRIMARY KEY,
  enabled INTEGER NOT NULL DEFAULT 0,
  description TEXT,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Seed with common config keys (update values for your project)
INSERT INTO business_config (key, value, description) VALUES
  ('business_name', 'MI-BOX of PROJECT_NAME', 'Display name'),
  ('business_phone', '', 'Business phone number (raw digits)'),
  ('business_email', '', 'Primary contact email'),
  ('timezone', 'America/Chicago', 'Business timezone');

-- Seed default feature flags
INSERT INTO feature_flags (key, enabled, description) VALUES
  ('maintenance_mode', 0, 'Show maintenance page when enabled'),
  ('email_notifications', 1, 'Send transactional emails');
