import "server-only";
import crypto from "node:crypto";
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
  async findById(id) {
    const row = await getDbAdapter().selectOne("pages", { id });
    return row ? toStaticPage(row) : null;
  },
  async findBySlug(slug) {
    const row = await getDbAdapter().selectOne("pages", { slug });
    return row ? toStaticPage(row) : null;
  },
  async create(input) {
    const inserted = await getDbAdapter().insertOne("pages", {
      id: `page-${crypto.randomUUID()}`,
      legacy_id: null,
      slug: input.slug,
      title: input.title,
      content_html: input.contentHtml,
      extra_json: JSON.stringify(input.extraJson),
      status: input.status,
      seo_title: input.seo.title,
      seo_description: input.seo.description,
      seo_keywords: input.seo.keywords,
      en_status: input.enStatus,
      en_data: JSON.stringify(input.enData),
    });
    return toStaticPage(inserted);
  },
  async update(id, patch) {
    const values: Record<string, unknown> = {};
    if (patch.slug !== undefined) values.slug = patch.slug;
    if (patch.title !== undefined) values.title = patch.title;
    if (patch.contentHtml !== undefined) values.content_html = patch.contentHtml;
    if (patch.extraJson !== undefined) values.extra_json = JSON.stringify(patch.extraJson);
    if (patch.status !== undefined) values.status = patch.status;
    if (patch.seo !== undefined) {
      values.seo_title = patch.seo.title;
      values.seo_description = patch.seo.description;
      values.seo_keywords = patch.seo.keywords;
    }
    if (patch.enStatus !== undefined) values.en_status = patch.enStatus;
    if (patch.enData !== undefined) values.en_data = JSON.stringify(patch.enData);
    const updated = await getDbAdapter().updateOne("pages", { id }, values);
    return updated ? toStaticPage(updated) : null;
  },
  async delete(id) {
    return getDbAdapter().deleteOne("pages", { id });
  },
};
