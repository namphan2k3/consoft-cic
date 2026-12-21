-- =============================================================================
-- Migration 0001: Initialize isolated schema `consoft_web` and helper objects
-- Strictly isolated: never modifies other schemas.
-- =============================================================================

CREATE SCHEMA IF NOT EXISTS consoft_web;

CREATE TABLE IF NOT EXISTS consoft_web.schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION consoft_web.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
