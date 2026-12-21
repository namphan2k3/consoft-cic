-- =============================================================================
-- Migration 0005: Media assets inventory, Admin users (Phase 4) & Audit logs
-- Zero-Trust prepared: legacy PHP `users` passwords are NEVER migrated here.
-- =============================================================================

CREATE TABLE IF NOT EXISTS consoft_web.media_assets (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  object_path TEXT NOT NULL UNIQUE,
  legacy_path TEXT NOT NULL DEFAULT '',
  bucket TEXT NOT NULL DEFAULT 'consoft-media',
  mime_type TEXT NOT NULL DEFAULT 'application/octet-stream',
  size_bytes BIGINT NOT NULL DEFAULT 0,
  sha256 TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_consoft_media_assets_legacy_path
  ON consoft_web.media_assets(legacy_path);

DROP TRIGGER IF EXISTS trg_consoft_media_assets_updated_at ON consoft_web.media_assets;
CREATE TRIGGER trg_consoft_media_assets_updated_at
  BEFORE UPDATE ON consoft_web.media_assets
  FOR EACH ROW EXECUTE FUNCTION consoft_web.set_updated_at();

CREATE TABLE IF NOT EXISTS consoft_web.admin_users (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('super_admin', 'editor', 'sales')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_consoft_admin_users_updated_at ON consoft_web.admin_users;
CREATE TRIGGER trg_consoft_admin_users_updated_at
  BEFORE UPDATE ON consoft_web.admin_users
  FOR EACH ROW EXECUTE FUNCTION consoft_web.set_updated_at();

CREATE TABLE IF NOT EXISTS consoft_web.audit_logs (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  actor_id TEXT REFERENCES consoft_web.admin_users(id) ON DELETE SET NULL,
  actor_email TEXT NOT NULL DEFAULT '',
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT NOT NULL DEFAULT '',
  details_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_consoft_audit_logs_entity_created
  ON consoft_web.audit_logs(entity, created_at DESC);
