import "server-only";
import { productSchema, type Product } from "./schema";
import type { ProductRepository } from "./repository";

/**
 * PostgreSQL (`consoft_web.products`) row mapper prepared for Phase 3.
 */
export function toProduct(row: Record<string, unknown>): Product {
  return productSchema.parse({
    id: String(row.id ?? ""),
    legacyId: row.legacy_id != null ? Number(row.legacy_id) : null,
    categoryId: String(row.category_id ?? ""),
    categorySlug: String(row.category_slug ?? "sp-khac"),
    code: String(row.code ?? ""),
    slug: String(row.slug ?? ""),
    name: String(row.name ?? ""),
    shortFeature: String(row.short_feature ?? ""),
    descriptionHtml: String(row.description_html ?? ""),
    systemConfigHtml: String(row.system_config_html ?? ""),
    videoEmbedHtml: String(row.video_embed_html ?? ""),
    bannerUrl: String(row.banner_url ?? ""),
    imageUrl: String(row.image_url ?? ""),
    documents: Array.isArray(row.documents_json) ? row.documents_json : [],
    downloadFile: String(row.download_file ?? ""),
    isFeaturedHome: Boolean(row.is_featured_home),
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

export const dbProductRepo: ProductRepository = {
  async findAll() {
    throw new Error("[consoft-web] dbProductRepo.findAll is scheduled for Phase 3 (DATA_SOURCE=db).");
  },
  async findBySlug() {
    throw new Error("[consoft-web] dbProductRepo.findBySlug is scheduled for Phase 3 (DATA_SOURCE=db).");
  },
  async findFeaturesByProductId() {
    throw new Error("[consoft-web] dbProductRepo.findFeaturesByProductId is scheduled for Phase 3 (DATA_SOURCE=db).");
  },
};
