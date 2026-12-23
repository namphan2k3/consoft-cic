import "server-only";
import crypto from "node:crypto";
import { getDbAdapter } from "@/lib/db-client";
import {
  articleCategorySchema,
  articleSchema,
  type Article,
  type ArticleCategory,
} from "./schema";
import type { ArticleRepository } from "./repository";

/**
 * PostgreSQL (`consoft_web.articles`) row mapper.
 */
export function toArticle(row: Record<string, unknown>): Article {
  return articleSchema.parse({
    id: String(row.id ?? ""),
    legacyId: row.legacy_id != null ? Number(row.legacy_id) : null,
    categoryId: row.category_id != null ? String(row.category_id) : "",
    categorySlug: String(row.category_slug ?? "tin-tuc"),
    slug: String(row.slug ?? ""),
    title: String(row.title ?? ""),
    sapo: String(row.sapo ?? ""),
    contentHtml: String(row.content_html ?? ""),
    imageUrl: String(row.image_url ?? ""),
    sortOrder: row.sort_order != null ? Number(row.sort_order) : 999,
    status: row.status === "draft" ? "draft" : "published",
    publishedAt: String(row.published_at ?? ""),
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
 * PostgreSQL (`consoft_web.article_categories`) row mapper.
 */
export function toArticleCategory(row: Record<string, unknown>): ArticleCategory {
  return articleCategorySchema.parse({
    id: String(row.id ?? ""),
    legacyId: row.legacy_id != null ? Number(row.legacy_id) : null,
    parentId: row.parent_id != null ? String(row.parent_id) : null,
    slug: String(row.slug ?? ""),
    name: String(row.name ?? ""),
    isNewsRoot: Boolean(row.is_news_root),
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

export const dbArticleRepo: ArticleRepository = {
  async findAll() {
    const rows = await getDbAdapter().selectAll("articles", {
      columns: [
        "id",
        "legacy_id",
        "category_id",
        "category_slug",
        "slug",
        "title",
        "sapo",
        "image_url",
        "sort_order",
        "status",
        "published_at",
        "seo_title",
        "seo_description",
        "seo_keywords",
        "en_status",
        "en_data",
      ],
      stripJsonKeys: { en_data: ["contentHtml"] },
      orderBy: [
        { column: "sort_order", ascending: true },
        { column: "published_at", ascending: false },
      ],
    });
    return rows.map(toArticle);
  },
  async findById(id) {
    const row = await getDbAdapter().selectOne("articles", { id });
    return row ? toArticle(row) : null;
  },
  async findBySlug(slug) {
    const row = await getDbAdapter().selectOne("articles", { slug });
    return row ? toArticle(row) : null;
  },
  async create(input) {
    const inserted = await getDbAdapter().insertOne("articles", {
      id: `art-${crypto.randomUUID()}`,
      legacy_id: null,
      category_id: input.categoryId || null,
      category_slug: input.categorySlug,
      slug: input.slug,
      title: input.title,
      sapo: input.sapo,
      content_html: input.contentHtml,
      image_url: input.imageUrl,
      sort_order: input.sortOrder,
      status: input.status,
      published_at: input.publishedAt,
      seo_title: input.seo.title,
      seo_description: input.seo.description,
      seo_keywords: input.seo.keywords,
      en_status: input.enStatus,
      en_data: JSON.stringify(input.enData),
    });
    return toArticle(inserted);
  },
  async update(id, patch) {
    const values: Record<string, unknown> = {};
    if (patch.categoryId !== undefined) values.category_id = patch.categoryId || null;
    if (patch.categorySlug !== undefined) values.category_slug = patch.categorySlug;
    if (patch.slug !== undefined) values.slug = patch.slug;
    if (patch.title !== undefined) values.title = patch.title;
    if (patch.sapo !== undefined) values.sapo = patch.sapo;
    if (patch.contentHtml !== undefined) values.content_html = patch.contentHtml;
    if (patch.imageUrl !== undefined) values.image_url = patch.imageUrl;
    if (patch.sortOrder !== undefined) values.sort_order = patch.sortOrder;
    if (patch.status !== undefined) values.status = patch.status;
    if (patch.publishedAt !== undefined) values.published_at = patch.publishedAt;
    if (patch.seo !== undefined) {
      values.seo_title = patch.seo.title;
      values.seo_description = patch.seo.description;
      values.seo_keywords = patch.seo.keywords;
    }
    if (patch.enStatus !== undefined) values.en_status = patch.enStatus;
    if (patch.enData !== undefined) values.en_data = JSON.stringify(patch.enData);
    const updated = await getDbAdapter().updateOne("articles", { id }, values);
    return updated ? toArticle(updated) : null;
  },
  async delete(id) {
    return getDbAdapter().deleteOne("articles", { id });
  },

  async findAllCategories() {
    const rows = await getDbAdapter().selectAll("article_categories", {
      orderBy: [{ column: "sort_order", ascending: true }],
    });
    return rows.map(toArticleCategory);
  },
  async findCategoryById(id) {
    const row = await getDbAdapter().selectOne("article_categories", { id });
    return row ? toArticleCategory(row) : null;
  },
  async findCategoryBySlug(slug) {
    const row = await getDbAdapter().selectOne("article_categories", { slug });
    return row ? toArticleCategory(row) : null;
  },
  async createCategory(input) {
    const inserted = await getDbAdapter().insertOne("article_categories", {
      id: `acat-${crypto.randomUUID()}`,
      legacy_id: null,
      parent_id: input.parentId || null,
      slug: input.slug,
      name: input.name,
      is_news_root: input.isNewsRoot,
      sort_order: input.sortOrder,
      status: input.status,
      seo_title: input.seo.title,
      seo_description: input.seo.description,
      seo_keywords: input.seo.keywords,
      en_status: input.enStatus,
      en_data: JSON.stringify(input.enData),
    });
    return toArticleCategory(inserted);
  },
  async updateCategory(id, patch) {
    const values: Record<string, unknown> = {};
    if (patch.parentId !== undefined) values.parent_id = patch.parentId || null;
    if (patch.slug !== undefined) values.slug = patch.slug;
    if (patch.name !== undefined) values.name = patch.name;
    if (patch.isNewsRoot !== undefined) values.is_news_root = patch.isNewsRoot;
    if (patch.sortOrder !== undefined) values.sort_order = patch.sortOrder;
    if (patch.status !== undefined) values.status = patch.status;
    if (patch.seo !== undefined) {
      values.seo_title = patch.seo.title;
      values.seo_description = patch.seo.description;
      values.seo_keywords = patch.seo.keywords;
    }
    if (patch.enStatus !== undefined) values.en_status = patch.enStatus;
    if (patch.enData !== undefined) values.en_data = JSON.stringify(patch.enData);
    const updated = await getDbAdapter().updateOne("article_categories", { id }, values);
    return updated ? toArticleCategory(updated) : null;
  },
  async deleteCategory(id) {
    return getDbAdapter().deleteOne("article_categories", { id });
  },
};
