-- =============================================================================
-- Migration 0002: Catalog tables (categories, products, product_features)
-- Matches src/features/{categories,products}/schema.ts and db.repo.ts mappers.
-- =============================================================================

CREATE TABLE IF NOT EXISTS consoft_web.categories (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  legacy_id INTEGER UNIQUE,
  parent_id TEXT REFERENCES consoft_web.categories(id) ON DELETE SET NULL,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  description_html TEXT NOT NULL DEFAULT '',
  banner_url TEXT NOT NULL DEFAULT '',
  show_products_in_menu BOOLEAN NOT NULL DEFAULT false,
  show_home BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 999,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  seo_keywords TEXT NOT NULL DEFAULT '',
  en_status TEXT NOT NULL DEFAULT 'none' CHECK (en_status IN ('none', 'legacy_import', 'draft', 'reviewed')),
  en_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_consoft_categories_parent ON consoft_web.categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_consoft_categories_status_sort ON consoft_web.categories(status, sort_order);

DROP TRIGGER IF EXISTS trg_consoft_categories_updated_at ON consoft_web.categories;
CREATE TRIGGER trg_consoft_categories_updated_at
  BEFORE UPDATE ON consoft_web.categories
  FOR EACH ROW EXECUTE FUNCTION consoft_web.set_updated_at();

CREATE TABLE IF NOT EXISTS consoft_web.products (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  legacy_id INTEGER UNIQUE,
  -- Nullable so draft legacy rows (e.g. lumion with legacy cid=0) remain preservable.
  category_id TEXT REFERENCES consoft_web.categories(id) ON DELETE SET NULL,
  category_slug TEXT NOT NULL DEFAULT 'sp-khac',
  code TEXT NOT NULL DEFAULT '',
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  short_feature TEXT NOT NULL DEFAULT '',
  description_html TEXT NOT NULL DEFAULT '',
  system_config_html TEXT NOT NULL DEFAULT '',
  video_embed_html TEXT NOT NULL DEFAULT '',
  banner_url TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  documents_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  download_file TEXT NOT NULL DEFAULT '',
  is_featured_home BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 999,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  seo_keywords TEXT NOT NULL DEFAULT '',
  en_status TEXT NOT NULL DEFAULT 'none' CHECK (en_status IN ('none', 'legacy_import', 'draft', 'reviewed')),
  en_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_consoft_products_category ON consoft_web.products(category_id);
CREATE INDEX IF NOT EXISTS idx_consoft_products_featured ON consoft_web.products(is_featured_home, status, sort_order);
CREATE INDEX IF NOT EXISTS idx_consoft_products_status_sort ON consoft_web.products(status, sort_order);

DROP TRIGGER IF EXISTS trg_consoft_products_updated_at ON consoft_web.products;
CREATE TRIGGER trg_consoft_products_updated_at
  BEFORE UPDATE ON consoft_web.products
  FOR EACH ROW EXECUTE FUNCTION consoft_web.set_updated_at();

CREATE TABLE IF NOT EXISTS consoft_web.product_features (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  legacy_id INTEGER UNIQUE,
  product_id TEXT NOT NULL REFERENCES consoft_web.products(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  content_html TEXT NOT NULL DEFAULT '',
  icon_url TEXT NOT NULL DEFAULT '',
  sub_tabs_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 999,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  en_status TEXT NOT NULL DEFAULT 'none' CHECK (en_status IN ('none', 'legacy_import', 'draft', 'reviewed')),
  en_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_consoft_product_features_product ON consoft_web.product_features(product_id, status, sort_order);

DROP TRIGGER IF EXISTS trg_consoft_product_features_updated_at ON consoft_web.product_features;
CREATE TRIGGER trg_consoft_product_features_updated_at
  BEFORE UPDATE ON consoft_web.product_features
  FOR EACH ROW EXECUTE FUNCTION consoft_web.set_updated_at();
