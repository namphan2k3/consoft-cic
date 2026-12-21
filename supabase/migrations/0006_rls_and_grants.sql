-- =============================================================================
-- Migration 0006: Row Level Security (RLS) & role-safe grants on `consoft_web`
-- Compatible with both standalone PostgreSQL 18 and Supabase Cloud roles.
-- =============================================================================

-- 1. Enable RLS on all tables inside `consoft_web`
ALTER TABLE consoft_web.schema_migrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE consoft_web.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE consoft_web.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE consoft_web.product_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE consoft_web.article_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE consoft_web.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE consoft_web.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE consoft_web.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE consoft_web.partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE consoft_web.supports ENABLE ROW LEVEL SECURITY;
ALTER TABLE consoft_web.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE consoft_web.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE consoft_web.redirects ENABLE ROW LEVEL SECURITY;
ALTER TABLE consoft_web.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE consoft_web.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE consoft_web.audit_logs ENABLE ROW LEVEL SECURITY;

-- 2. Public read policies for published storefront content
DO $$
DECLARE
  has_anon BOOLEAN := EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon');
  has_auth BOOLEAN := EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated');
  has_srv  BOOLEAN := EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role');
  tbl TEXT;
BEGIN
  IF has_anon THEN
    EXECUTE 'GRANT USAGE ON SCHEMA consoft_web TO anon';
  END IF;
  IF has_auth THEN
    EXECUTE 'GRANT USAGE ON SCHEMA consoft_web TO authenticated';
  END IF;
  IF has_srv THEN
    EXECUTE 'GRANT USAGE ON SCHEMA consoft_web TO service_role';
    EXECUTE 'GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA consoft_web TO service_role';
    EXECUTE 'GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA consoft_web TO service_role';
  END IF;

  -- Tables readable publicly when status = 'published'
  FOREACH tbl IN ARRAY ARRAY[
    'categories',
    'products',
    'product_features',
    'article_categories',
    'articles',
    'pages',
    'banners',
    'partners',
    'supports',
    'media_assets'
  ] LOOP
    IF has_anon THEN
      EXECUTE format('GRANT SELECT ON consoft_web.%I TO anon', tbl);
    END IF;
    IF has_auth THEN
      EXECUTE format('GRANT SELECT ON consoft_web.%I TO authenticated', tbl);
    END IF;

    EXECUTE format('DROP POLICY IF EXISTS %I ON consoft_web.%I', tbl || '_public_read', tbl);
    EXECUTE format(
      'CREATE POLICY %I ON consoft_web.%I FOR SELECT USING (status = ''published'')',
      tbl || '_public_read',
      tbl
    );
  END LOOP;

  -- Redirects readable when is_active = true
  IF has_anon THEN
    EXECUTE 'GRANT SELECT ON consoft_web.redirects TO anon';
  END IF;
  IF has_auth THEN
    EXECUTE 'GRANT SELECT ON consoft_web.redirects TO authenticated';
  END IF;
  DROP POLICY IF EXISTS redirects_public_read ON consoft_web.redirects;
  CREATE POLICY redirects_public_read ON consoft_web.redirects
    FOR SELECT USING (is_active = true);

  -- Site settings public read limited to non-secret key = 'general'
  IF has_anon THEN
    EXECUTE 'GRANT SELECT ON consoft_web.site_settings TO anon';
  END IF;
  IF has_auth THEN
    EXECUTE 'GRANT SELECT ON consoft_web.site_settings TO authenticated';
  END IF;
  DROP POLICY IF EXISTS site_settings_public_read ON consoft_web.site_settings;
  CREATE POLICY site_settings_public_read ON consoft_web.site_settings
    FOR SELECT USING (key = 'general');

  -- Sensitive tables: no policies for anon/authenticated (server service_role only)
  IF has_srv THEN
    FOREACH tbl IN ARRAY ARRAY[
      'schema_migrations',
      'categories',
      'products',
      'product_features',
      'article_categories',
      'articles',
      'pages',
      'banners',
      'partners',
      'supports',
      'leads',
      'site_settings',
      'redirects',
      'media_assets',
      'admin_users',
      'audit_logs'
    ] LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON consoft_web.%I', tbl || '_service_all', tbl);
      EXECUTE format(
        'CREATE POLICY %I ON consoft_web.%I FOR ALL TO service_role USING (true) WITH CHECK (true)',
        tbl || '_service_all',
        tbl
      );
    END LOOP;
  END IF;
END
$$;
