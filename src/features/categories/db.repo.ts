import "server-only";
import crypto from "node:crypto";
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
  async findById(id: string) {
    const row = await getDbAdapter().selectOne("categories", { id });
    return row ? toCategory(row) : null;
  },
  async findBySlug(slug: string) {
    const row = await getDbAdapter().selectOne("categories", { slug });
    return row ? toCategory(row) : null;
  },
  async create(input) {
    const inserted = await getDbAdapter().insertOne("categories", {
      id: `cat-${crypto.randomUUID()}`,
      legacy_id: null,
      parent_id: input.parentId || null,
      slug: input.slug,
      name: input.name,
      summary: input.summary,
      description_html: input.descriptionHtml,
      banner_url: input.bannerUrl,
      show_products_in_menu: input.showProductsInMenu,
      show_home: input.showHome,
      sort_order: input.sortOrder,
      status: input.status,
      seo_title: input.seo.title,
      seo_description: input.seo.description,
      seo_keywords: input.seo.keywords,
      en_status: input.enStatus,
      en_data: JSON.stringify(input.enData),
    });
    return toCategory(inserted);
  },
  async update(id, patch) {
    const values: Record<string, unknown> = {};
    if (patch.parentId !== undefined) values.parent_id = patch.parentId || null;
    if (patch.slug !== undefined) values.slug = patch.slug;
    if (patch.name !== undefined) values.name = patch.name;
    if (patch.summary !== undefined) values.summary = patch.summary;
    if (patch.descriptionHtml !== undefined) values.description_html = patch.descriptionHtml;
    if (patch.bannerUrl !== undefined) values.banner_url = patch.bannerUrl;
    if (patch.showProductsInMenu !== undefined) values.show_products_in_menu = patch.showProductsInMenu;
    if (patch.showHome !== undefined) values.show_home = patch.showHome;
    if (patch.sortOrder !== undefined) values.sort_order = patch.sortOrder;
    if (patch.status !== undefined) values.status = patch.status;
    if (patch.seo !== undefined) {
      values.seo_title = patch.seo.title;
      values.seo_description = patch.seo.description;
      values.seo_keywords = patch.seo.keywords;
    }
    if (patch.enStatus !== undefined) values.en_status = patch.enStatus;
    if (patch.enData !== undefined) values.en_data = JSON.stringify(patch.enData);
    const updated = await getDbAdapter().updateOne("categories", { id }, values);
    return updated ? toCategory(updated) : null;
  },
  async delete(id) {
    return getDbAdapter().deleteOne("categories", { id });
  },
};
