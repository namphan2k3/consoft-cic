import "server-only";
import { getDbAdapter } from "@/lib/db-client";
import { categorySchema, type Category } from "./schema";
import type { CategoryRepository } from "./repository";

/**
 * PostgreSQL (`consoft_web.categories`) row mapper.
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
    const rows = await getDbAdapter().selectAll("categories", {
      orderBy: [{ column: "sort_order", ascending: true }],
    });
    return rows.map(toCategory);
  },
  async findBySlug(slug: string) {
    const row = await getDbAdapter().selectOne("categories", { slug });
    return row ? toCategory(row) : null;
  },
};
