import "server-only";
import crypto from "node:crypto";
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
  async findById(id: string) {
    const row = await getDbAdapter().selectOne("products", { id });
    return row ? toProduct(row) : null;
  },
  async findBySlug(slug: string) {
    const row = await getDbAdapter().selectOne("products", { slug });
    return row ? toProduct(row) : null;
  },
  async create(input) {
    const inserted = await getDbAdapter().insertOne("products", {
      id: `prod-${crypto.randomUUID()}`,
      legacy_id: null,
      category_id: input.categoryId || null,
      category_slug: input.categorySlug,
      code: input.code,
      slug: input.slug,
      name: input.name,
      short_feature: input.shortFeature,
      description_html: input.descriptionHtml,
      system_config_html: input.systemConfigHtml,
      video_embed_html: input.videoEmbedHtml,
      banner_url: input.bannerUrl,
      image_url: input.imageUrl,
      documents_json: JSON.stringify(input.documents),
      download_file: input.downloadFile,
      is_featured_home: input.isFeaturedHome,
      sort_order: input.sortOrder,
      status: input.status,
      seo_title: input.seo.title,
      seo_description: input.seo.description,
      seo_keywords: input.seo.keywords,
      en_status: input.enStatus,
      en_data: JSON.stringify(input.enData),
    });
    return toProduct(inserted);
  },
  async update(id, patch) {
    const values: Record<string, unknown> = {};
    if (patch.categoryId !== undefined) values.category_id = patch.categoryId || null;
    if (patch.categorySlug !== undefined) values.category_slug = patch.categorySlug;
    if (patch.code !== undefined) values.code = patch.code;
    if (patch.slug !== undefined) values.slug = patch.slug;
    if (patch.name !== undefined) values.name = patch.name;
    if (patch.shortFeature !== undefined) values.short_feature = patch.shortFeature;
    if (patch.descriptionHtml !== undefined) values.description_html = patch.descriptionHtml;
    if (patch.systemConfigHtml !== undefined) values.system_config_html = patch.systemConfigHtml;
    if (patch.videoEmbedHtml !== undefined) values.video_embed_html = patch.videoEmbedHtml;
    if (patch.bannerUrl !== undefined) values.banner_url = patch.bannerUrl;
    if (patch.imageUrl !== undefined) values.image_url = patch.imageUrl;
    if (patch.documents !== undefined) values.documents_json = JSON.stringify(patch.documents);
    if (patch.downloadFile !== undefined) values.download_file = patch.downloadFile;
    if (patch.isFeaturedHome !== undefined) values.is_featured_home = patch.isFeaturedHome;
    if (patch.sortOrder !== undefined) values.sort_order = patch.sortOrder;
    if (patch.status !== undefined) values.status = patch.status;
    if (patch.seo !== undefined) {
      values.seo_title = patch.seo.title;
      values.seo_description = patch.seo.description;
      values.seo_keywords = patch.seo.keywords;
    }
    if (patch.enStatus !== undefined) values.en_status = patch.enStatus;
    if (patch.enData !== undefined) values.en_data = JSON.stringify(patch.enData);
    const updated = await getDbAdapter().updateOne("products", { id }, values);
    return updated ? toProduct(updated) : null;
  },
  async delete(id) {
    return getDbAdapter().deleteOne("products", { id });
  },
  async findFeaturesByProductId(productId: string) {
    const rows = await getDbAdapter().selectAll("product_features", {
      where: { product_id: productId },
      orderBy: [{ column: "sort_order", ascending: true }],
    });
    return rows.map(toProductFeature);
  },
  async findFeatureById(featureId: string) {
    const row = await getDbAdapter().selectOne("product_features", { id: featureId });
    return row ? toProductFeature(row) : null;
  },
  async createFeature(productId, input) {
    const inserted = await getDbAdapter().insertOne("product_features", {
      id: `feat-${crypto.randomUUID()}`,
      legacy_id: null,
      product_id: productId,
      slug: input.slug,
      title: input.title,
      content_html: input.contentHtml,
      icon_url: input.iconUrl,
      sub_tabs_json: JSON.stringify(input.subTabs),
      sort_order: input.sortOrder,
      status: input.status,
      en_status: input.enStatus,
      en_data: JSON.stringify(input.enData),
    });
    return toProductFeature(inserted);
  },
  async updateFeature(featureId, patch) {
    const values: Record<string, unknown> = {};
    if (patch.slug !== undefined) values.slug = patch.slug;
    if (patch.title !== undefined) values.title = patch.title;
    if (patch.contentHtml !== undefined) values.content_html = patch.contentHtml;
    if (patch.iconUrl !== undefined) values.icon_url = patch.iconUrl;
    if (patch.subTabs !== undefined) values.sub_tabs_json = JSON.stringify(patch.subTabs);
    if (patch.sortOrder !== undefined) values.sort_order = patch.sortOrder;
    if (patch.status !== undefined) values.status = patch.status;
    if (patch.enStatus !== undefined) values.en_status = patch.enStatus;
    if (patch.enData !== undefined) values.en_data = JSON.stringify(patch.enData);
    const updated = await getDbAdapter().updateOne("product_features", { id: featureId }, values);
    return updated ? toProductFeature(updated) : null;
  },
  async deleteFeature(featureId) {
    return getDbAdapter().deleteOne("product_features", { id: featureId });
  },
};
