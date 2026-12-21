import "server-only";
import { pageSchema, type StaticPage } from "./schema";
import type { PageRepository } from "./repository";

export function toStaticPage(row: Record<string, unknown>): StaticPage {
  return pageSchema.parse({
    id: String(row.id ?? ""),
    legacyId: row.legacy_id != null ? Number(row.legacy_id) : null,
    slug: String(row.slug ?? ""),
    title: String(row.title ?? ""),
    contentHtml: String(row.content_html ?? ""),
    extraJson: row.extra_json ?? {},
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

export const dbPageRepo: PageRepository = {
  async findAll() {
    throw new Error("[consoft-web] dbPageRepo.findAll is scheduled for Phase 3.");
  },
  async findBySlug() {
    throw new Error("[consoft-web] dbPageRepo.findBySlug is scheduled for Phase 3.");
  },
};
