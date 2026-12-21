-- =============================================================================
-- Migration 0004: Marketing, leads, site_settings and SEO redirects
-- =============================================================================

CREATE TABLE IF NOT EXISTS consoft_web.banners (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  legacy_id INTEGER UNIQUE,
  group_key TEXT NOT NULL DEFAULT 'hero_slide' CHECK (group_key IN ('hero_slide', 'inner_banner')),
  title TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  link_url TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 999,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  en_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_consoft_banners_group_status_sort
  ON consoft_web.banners(group_key, status, sort_order);

DROP TRIGGER IF EXISTS trg_consoft_banners_updated_at ON consoft_web.banners;
CREATE TRIGGER trg_consoft_banners_updated_at
  BEFORE UPDATE ON consoft_web.banners
  FOR EACH ROW EXECUTE FUNCTION consoft_web.set_updated_at();

CREATE TABLE IF NOT EXISTS consoft_web.partners (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  legacy_id INTEGER UNIQUE,
  name TEXT NOT NULL,
  logo_url TEXT NOT NULL DEFAULT '',
  website_url TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 999,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_consoft_partners_status_sort
  ON consoft_web.partners(status, sort_order);

DROP TRIGGER IF EXISTS trg_consoft_partners_updated_at ON consoft_web.partners;
CREATE TRIGGER trg_consoft_partners_updated_at
  BEFORE UPDATE ON consoft_web.partners
  FOR EACH ROW EXECUTE FUNCTION consoft_web.set_updated_at();

CREATE TABLE IF NOT EXISTS consoft_web.supports (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  legacy_id INTEGER UNIQUE,
  full_name TEXT NOT NULL,
  region TEXT NOT NULL DEFAULT 'north' CHECK (region IN ('north', 'south')),
  phone TEXT NOT NULL DEFAULT '',
  phone_href TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  zalo TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 999,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_consoft_supports_region_status_sort
  ON consoft_web.supports(region, status, sort_order);

DROP TRIGGER IF EXISTS trg_consoft_supports_updated_at ON consoft_web.supports;
CREATE TRIGGER trg_consoft_supports_updated_at
  BEFORE UPDATE ON consoft_web.supports
  FOR EACH ROW EXECUTE FUNCTION consoft_web.set_updated_at();

CREATE TABLE IF NOT EXISTS consoft_web.leads (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  legacy_id INTEGER UNIQUE,
  lead_type TEXT NOT NULL DEFAULT 'contact' CHECK (lead_type IN ('contact', 'trial', 'pricing')),
  full_name TEXT NOT NULL,
  company TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  source_page TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'processing', 'done', 'spam')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_consoft_leads_status_created
  ON consoft_web.leads(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_consoft_leads_type_created
  ON consoft_web.leads(lead_type, created_at DESC);

DROP TRIGGER IF EXISTS trg_consoft_leads_updated_at ON consoft_web.leads;
CREATE TRIGGER trg_consoft_leads_updated_at
  BEFORE UPDATE ON consoft_web.leads
  FOR EACH ROW EXECUTE FUNCTION consoft_web.set_updated_at();

CREATE TABLE IF NOT EXISTS consoft_web.site_settings (
  key TEXT PRIMARY KEY,
  value_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_consoft_site_settings_updated_at ON consoft_web.site_settings;
CREATE TRIGGER trg_consoft_site_settings_updated_at
  BEFORE UPDATE ON consoft_web.site_settings
  FOR EACH ROW EXECUTE FUNCTION consoft_web.set_updated_at();

CREATE TABLE IF NOT EXISTS consoft_web.redirects (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  source_path TEXT NOT NULL UNIQUE,
  destination_path TEXT NOT NULL,
  status_code INTEGER NOT NULL DEFAULT 308 CHECK (status_code IN (301, 302, 307, 308)),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_consoft_redirects_active
  ON consoft_web.redirects(is_active, source_path);

DROP TRIGGER IF EXISTS trg_consoft_redirects_updated_at ON consoft_web.redirects;
CREATE TRIGGER trg_consoft_redirects_updated_at
  BEFORE UPDATE ON consoft_web.redirects
  FOR EACH ROW EXECUTE FUNCTION consoft_web.set_updated_at();
