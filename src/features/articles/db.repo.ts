import "server-only";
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
      stripJsonKeys: {
        en_data: ["contentHtml"],
      },
      orderBy: [
        { column: "sort_order", ascending: true },
        { column: "published_at", ascending: false },
      ],
    });
    return rows.map(toArticle);
  },
  async findBySlug(slug: string) {
    const row = await getDbAdapter().selectOne("articles", { slug });
    return row ? toArticle(row) : null;
  },
  async findAllCategories() {
    const rows = await getDbAdapter().selectAll("article_categories", {
      orderBy: [{ column: "sort_order", ascending: true }],
    });
    return rows.map(toArticleCategory);
  },
};
