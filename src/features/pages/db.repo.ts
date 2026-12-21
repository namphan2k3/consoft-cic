import "server-only";
import { getDbAdapter } from "@/lib/db-client";
import { pageSchema, type StaticPage } from "./schema";
import type { PageRepository } from "./repository";

/**
 * PostgreSQL (`consoft_web.pages`) row mapper.
 */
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
    const rows = await getDbAdapter().selectAll("pages", {
      orderBy: [{ column: "slug", ascending: true }],
    });
    return rows.map(toStaticPage);
  },
  async findBySlug(slug: string) {
    const row = await getDbAdapter().selectOne("pages", { slug });
    return row ? toStaticPage(row) : null;
  },
};
