import "server-only";
import { env } from "@/lib/env";

export type EntityDataSourceKey =
  | "CATEGORIES"
  | "PRODUCTS"
  | "ARTICLES"
  | "PAGES"
  | "BANNERS"
  | "PARTNERS"
  | "SUPPORTS"
  | "SETTINGS"
  | "LEADS"
  | "MEDIA";

/**
 * Single point in the codebase deciding whether an entity reads from
 * Mock JSON (`src/mocks/data/*.json`) or PostgreSQL (`consoft_web`).
 * Supports global `DATA_SOURCE=mock|db` and per-entity `DATA_SOURCE_<ENTITY>=db`.
 */
export function resolveDataSource(entity: EntityDataSourceKey): "mock" | "db" {
  const overrideKey = `DATA_SOURCE_${entity}` as const;
  const override = env[overrideKey];
  return override ?? env.DATA_SOURCE;
}

export function selectRepository<T>(
  entity: EntityDataSourceKey,
  implementations: { mock: T; db: T },
): T {
  return resolveDataSource(entity) === "db"
    ? implementations.db
    : implementations.mock;
}
