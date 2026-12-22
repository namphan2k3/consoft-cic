import "server-only";
import { getDbAdapter } from "@/lib/db-client";
import {
  productFeatureSchema,
  productSchema,
  type Product,
  type ProductFeature,
} from "./schema";
import type { ProductRepository } from "./repository";

/**
 * PostgreSQL (`consoft_web.products`) row mapper.
 */
export function toProduct(row: Record<string, unknown>): Product {
  return productSchema.parse({
    id: String(row.id ?? ""),
    legacyId: row.legacy_id != null ? Number(row.legacy_id) : null,
    categoryId: row.category_id != null ? String(row.category_id) : "0",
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

/**
 * PostgreSQL (`consoft_web.product_features`) row mapper.
 */
export function toProductFeature(row: Record<string, unknown>): ProductFeature {
  return productFeatureSchema.parse({
    id: String(row.id ?? ""),
    legacyId: row.legacy_id != null ? Number(row.legacy_id) : null,
    productId: String(row.product_id ?? ""),
    slug: String(row.slug ?? ""),
    title: String(row.title ?? ""),
    contentHtml: String(row.content_html ?? ""),
    iconUrl: String(row.icon_url ?? ""),
    subTabs: Array.isArray(row.sub_tabs_json) ? row.sub_tabs_json : [],
    sortOrder: row.sort_order != null ? Number(row.sort_order) : 999,
    status: row.status === "draft" ? "draft" : "published",
    enStatus: row.en_status ?? "none",
    enData: row.en_data ?? {},
  });
}

export const dbProductRepo: ProductRepository = {
  async findAll() {
    const rows = await getDbAdapter().selectAll("products", {
      columns: [
        "id",
        "legacy_id",
        "category_id",
        "category_slug",
        "code",
        "slug",
        "name",
        "short_feature",
        "banner_url",
        "image_url",
        "documents_json",
        "download_file",
        "is_featured_home",
        "sort_order",
        "status",
        "seo_title",
        "seo_description",
        "seo_keywords",
        "en_status",
        "en_data",
      ],
      stripJsonKeys: {
        en_data: ["descriptionHtml", "systemConfigHtml", "videoEmbedHtml"],
      },
      orderBy: [{ column: "sort_order", ascending: true }],
    });
    return rows.map(toProduct);
  },
  async findBySlug(slug: string) {
    const row = await getDbAdapter().selectOne("products", { slug });
    return row ? toProduct(row) : null;
  },
  async findFeaturesByProductId(productId: string) {
    const rows = await getDbAdapter().selectAll("product_features", {
      where: { product_id: productId },
      orderBy: [{ column: "sort_order", ascending: true }],
    });
    return rows.map(toProductFeature);
  },
};
