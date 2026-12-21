import "server-only";
import { categorySchema, type Category } from "./schema";
import type { CategoryRepository } from "./repository";

/**
 * PostgreSQL (`consoft_web.categories`) row mapper prepared for Phase 3.
 */
export function toCategory(row: Record<string, unknown>): Category {
  return categorySchema.parse({
    id: String(row.id ?? ""),
    legacyId: row.legacy_id != null ? Number(row.legacy_id) : null,
    parentId: row.parent_id != null ? String(row.parent_id) : null,
    slug: String(row.slug ?? ""),
    name: String(row.name ?? ""),
    summary: String(row.summary ?? ""),
    descriptionHtml: String(row.description_html ?? ""),
    bannerUrl: String(row.banner_url ?? ""),
    showProductsInMenu: Boolean(row.show_products_in_menu),
    showHome: Boolean(row.show_home),
    sortOrder: row.sort_order != null ? Number(row.sort_order) : 999,
    status: row.status === "draft" ? "draft" : "published",
    seo: {
      title: String(row.seo_title ?? ""),
      description: String(row.seo_description ?? ""),
      keywords: String(row.seo_keywords ?? ""),
    },
    enStatus: row.en_status ?? "none",
    enData: row.en_data ?? {},
  });
}

export const dbCategoryRepo: CategoryRepository = {
  async findAll() {
    throw new Error("[consoft-web] dbCategoryRepo.findAll is scheduled for Phase 3 (DATA_SOURCE=db).");
  },
  async findBySlug() {
    throw new Error("[consoft-web] dbCategoryRepo.findBySlug is scheduled for Phase 3 (DATA_SOURCE=db).");
  },
};
