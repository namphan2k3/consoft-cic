import "server-only";
import { env } from "@/lib/env";
import type { CategoryRepository } from "@/features/categories/repository";
import { mockCategoryRepo } from "@/features/categories/mock.repo";
import { dbCategoryRepo } from "@/features/categories/db.repo";
import type { ProductRepository } from "@/features/products/repository";
import { mockProductRepo } from "@/features/products/mock.repo";
import { dbProductRepo } from "@/features/products/db.repo";
import type { ArticleRepository } from "@/features/articles/repository";
import { mockArticleRepo } from "@/features/articles/mock.repo";
import { dbArticleRepo } from "@/features/articles/db.repo";
import type { PageRepository } from "@/features/pages/repository";
import { mockPageRepo } from "@/features/pages/mock.repo";
import { dbPageRepo } from "@/features/pages/db.repo";
import type { BannerRepository } from "@/features/banners/repository";
import { mockBannerRepo } from "@/features/banners/mock.repo";
import { dbBannerRepo } from "@/features/banners/db.repo";
import type { PartnerRepository } from "@/features/partners/repository";
import { mockPartnerRepo } from "@/features/partners/mock.repo";
import { dbPartnerRepo } from "@/features/partners/db.repo";
import type { SupportRepository } from "@/features/supports/repository";
import { mockSupportRepo } from "@/features/supports/mock.repo";
import { dbSupportRepo } from "@/features/supports/db.repo";
import type { SettingsRepository } from "@/features/settings/repository";
import { mockSettingsRepo } from "@/features/settings/mock.repo";
import { dbSettingsRepo } from "@/features/settings/db.repo";
import type { LeadRepository } from "@/features/leads/repository";
import { mockLeadRepo } from "@/features/leads/mock.repo";
import { dbLeadRepo } from "@/features/leads/db.repo";
import type { RedirectRepository } from "@/features/redirects/repository";
import { mockRedirectRepo } from "@/features/redirects/mock.repo";
import { dbRedirectRepo } from "@/features/redirects/db.repo";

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
  | "REDIRECTS"
  | "MEDIA";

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

export function getCategoryRepo(): CategoryRepository {
  return selectRepository("CATEGORIES", { mock: mockCategoryRepo, db: dbCategoryRepo });
}

export function getProductRepo(): ProductRepository {
  return selectRepository("PRODUCTS", { mock: mockProductRepo, db: dbProductRepo });
}

export function getArticleRepo(): ArticleRepository {
  return selectRepository("ARTICLES", { mock: mockArticleRepo, db: dbArticleRepo });
}

export function getPageRepo(): PageRepository {
  return selectRepository("PAGES", { mock: mockPageRepo, db: dbPageRepo });
}

export function getBannerRepo(): BannerRepository {
  return selectRepository("BANNERS", { mock: mockBannerRepo, db: dbBannerRepo });
}

export function getPartnerRepo(): PartnerRepository {
  return selectRepository("PARTNERS", { mock: mockPartnerRepo, db: dbPartnerRepo });
}

export function getSupportRepo(): SupportRepository {
  return selectRepository("SUPPORTS", { mock: mockSupportRepo, db: dbSupportRepo });
}

export function getSettingsRepo(): SettingsRepository {
  return selectRepository("SETTINGS", { mock: mockSettingsRepo, db: dbSettingsRepo });
}

export function getLeadRepo(): LeadRepository {
  return selectRepository("LEADS", { mock: mockLeadRepo, db: dbLeadRepo });
}

export function getRedirectRepo(): RedirectRepository {
  return selectRepository("REDIRECTS", { mock: mockRedirectRepo, db: dbRedirectRepo });
}
