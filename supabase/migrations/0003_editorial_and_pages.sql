-- =============================================================================
-- Migration 0003: Editorial & static pages (article_categories, articles, pages)
-- =============================================================================

CREATE TABLE IF NOT EXISTS consoft_web.article_categories (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  legacy_id INTEGER UNIQUE,
  parent_id TEXT REFERENCES consoft_web.article_categories(id) ON DELETE SET NULL,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  is_news_root BOOLEAN NOT NULL DEFAULT false,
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

CREATE INDEX IF NOT EXISTS idx_consoft_article_categories_status_sort
  ON consoft_web.article_categories(status, sort_order);

DROP TRIGGER IF EXISTS trg_consoft_article_categories_updated_at ON consoft_web.article_categories;
CREATE TRIGGER trg_consoft_article_categories_updated_at
  BEFORE UPDATE ON consoft_web.article_categories
  FOR EACH ROW EXECUTE FUNCTION consoft_web.set_updated_at();

CREATE TABLE IF NOT EXISTS consoft_web.articles (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  legacy_id INTEGER UNIQUE,
  category_id TEXT REFERENCES consoft_web.article_categories(id) ON DELETE SET NULL,
  category_slug TEXT NOT NULL DEFAULT 'tin-tuc',
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  sapo TEXT NOT NULL DEFAULT '',
  content_html TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 999,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  published_at TEXT NOT NULL DEFAULT '',
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  seo_keywords TEXT NOT NULL DEFAULT '',
  en_status TEXT NOT NULL DEFAULT 'none' CHECK (en_status IN ('none', 'legacy_import', 'draft', 'reviewed')),
  en_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_consoft_articles_category ON consoft_web.articles(category_id);
CREATE INDEX IF NOT EXISTS idx_consoft_articles_status_sort ON consoft_web.articles(status, sort_order, published_at DESC);

DROP TRIGGER IF EXISTS trg_consoft_articles_updated_at ON consoft_web.articles;
CREATE TRIGGER trg_consoft_articles_updated_at
  BEFORE UPDATE ON consoft_web.articles
  FOR EACH ROW EXECUTE FUNCTION consoft_web.set_updated_at();

CREATE TABLE IF NOT EXISTS consoft_web.pages (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  legacy_id INTEGER UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  content_html TEXT NOT NULL DEFAULT '',
  extra_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  seo_keywords TEXT NOT NULL DEFAULT '',
  en_status TEXT NOT NULL DEFAULT 'none' CHECK (en_status IN ('none', 'legacy_import', 'draft', 'reviewed')),
  en_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_consoft_pages_status ON consoft_web.pages(status);

DROP TRIGGER IF EXISTS trg_consoft_pages_updated_at ON consoft_web.pages;
CREATE TRIGGER trg_consoft_pages_updated_at
  BEFORE UPDATE ON consoft_web.pages
  FOR EACH ROW EXECUTE FUNCTION consoft_web.set_updated_at();
