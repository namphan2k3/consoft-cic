-- Allow legacy AdminCP usernames (admin, tuandinh, nguyenthanhtu, vananh)
-- and shared emails across legacy accounts (admin + tuandinh).
ALTER TABLE consoft_web.admin_users
  ADD COLUMN IF NOT EXISTS username TEXT;

ALTER TABLE consoft_web.admin_users
  DROP CONSTRAINT IF EXISTS admin_users_email_key;

CREATE UNIQUE INDEX IF NOT EXISTS uq_consoft_admin_users_username_lower
  ON consoft_web.admin_users (LOWER(username))
  WHERE username IS NOT NULL AND username <> '';

CREATE INDEX IF NOT EXISTS idx_consoft_admin_users_email_lower
  ON consoft_web.admin_users (LOWER(email));
