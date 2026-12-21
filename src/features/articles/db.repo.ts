import "server-only";
import { articleSchema, type Article } from "./schema";
import type { ArticleRepository } from "./repository";

export function toArticle(row: Record<string, unknown>): Article {
  return articleSchema.parse({
    id: String(row.id ?? ""),
    legacyId: row.legacy_id != null ? Number(row.legacy_id) : null,
    categoryId: String(row.category_id ?? ""),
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

export const dbArticleRepo: ArticleRepository = {
  async findAll() {
    throw new Error("[consoft-web] dbArticleRepo.findAll is scheduled for Phase 3.");
  },
  async findBySlug() {
    throw new Error("[consoft-web] dbArticleRepo.findBySlug is scheduled for Phase 3.");
  },
  async findAllCategories() {
    throw new Error("[consoft-web] dbArticleRepo.findAllCategories is scheduled for Phase 3.");
  },
};
