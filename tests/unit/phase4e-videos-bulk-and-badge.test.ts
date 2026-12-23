import { afterEach, describe, expect, it } from "vitest";
import { setDbAdapterForTest, type DbAdapter, type DbRow } from "@/lib/db-client";
import {
  buildYouTubeEmbedHtml,
  extractYouTubeEmbedIds,
  extractYouTubeVideoId,
  normalizeVideoEmbedInput,
} from "@/lib/sanitize-html";
import {
  bulkActionLeadsAdmin,
  countNewLeads,
  submitLead,
} from "@/features/leads/service";
import {
  bulkActionProductsAdmin,
  createProductAdmin,
} from "@/features/products/service";
import {
  bulkActionArticlesAdmin,
  createArticleAdmin,
} from "@/features/articles/service";
import { createCategoryAdmin } from "@/features/categories/service";

function createInMemoryDb(): DbAdapter {
  const store = new Map<string, DbRow[]>();
  const rowsOf = (name: string) => {
    let arr = store.get(name);
    if (!arr) {
      arr = [];
      store.set(name, arr);
    }
    return arr;
  };
  const matches = (row: DbRow, where?: Record<string, string | number | boolean | null>) => {
    if (!where) return true;
    return Object.entries(where).every(([k, v]) => (v === null ? row[k] == null : row[k] === v));
  };
  const parseJsonFields = (row: DbRow): DbRow => {
    const out: DbRow = { ...row };
    for (const k of ["en_data", "extra_json", "sub_tabs_json", "documents_json"]) {
      if (typeof out[k] === "string") {
        try {
          out[k] = JSON.parse(out[k] as string);
        } catch {
          // leave raw string
        }
      }
    }
    return out;
  };

  return {
    async selectAll(table, options) {
      return rowsOf(table).filter((r) => matches(r, options?.where));
    },
    async selectOne(table, where) {
      return rowsOf(table).find((r) => matches(r, where)) ?? null;
    },
    async insertOne(table, values) {
      const row = parseJsonFields(values);
      rowsOf(table).push(row);
      return row;
    },
    async upsertOne(table, values, conflictCol) {
      const arr = rowsOf(table);
      const parsed = parseJsonFields(values);
      const idx = arr.findIndex((r) => r[conflictCol] === parsed[conflictCol]);
      if (idx >= 0) {
        arr[idx] = { ...arr[idx], ...parsed };
        return arr[idx];
      }
      arr.push(parsed);
      return parsed;
    },
    async updateOne(table, where, values) {
      const arr = rowsOf(table);
      const idx = arr.findIndex((r) => matches(r, where));
      if (idx === -1) return null;
      arr[idx] = { ...arr[idx], ...parseJsonFields(values) };
      return arr[idx];
    },
    async deleteOne(table, where) {
      const arr = rowsOf(table);
      const idx = arr.findIndex((r) => matches(r, where));
      if (idx === -1) return false;
      arr.splice(idx, 1);
      return true;
    },
    async count(table, where) {
      return rowsOf(table).filter((r) => matches(r, where)).length;
    },
  };
}

describe("Phase 4E – Multi-video YouTube helpers", () => {
  it("extracts IDs from watch, short, embed, shorts, and scheme-less URLs", () => {
    expect(extractYouTubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(extractYouTubeVideoId("https://youtu.be/abcDEF_1234")).toBe("abcDEF_1234");
    expect(extractYouTubeVideoId("www.youtube.com/watch?v=XyZ12345678")).toBe("XyZ12345678");
    expect(extractYouTubeVideoId("//www.youtube.com/embed/EmbedId9999")).toBe("EmbedId9999");
    expect(extractYouTubeVideoId("https://www.youtube.com/shorts/ShortId8888")).toBe("ShortId8888");
    expect(extractYouTubeVideoId("https://evil.example.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(extractYouTubeVideoId("javascript:alert(1)")).toBeNull();
  });

  it("extracts unique safe IDs from mixed iframe HTML + raw URLs and ignores XSS", () => {
    const raw = `
      <script>alert(1)</script>
      <iframe src="https://www.youtube.com/embed/VidOne11111"></iframe>
      <iframe src="https://evil.example.com/embed/BadVideo999"></iframe>
      https://youtu.be/VidTwo22222
      www.youtube.com/watch?v=VidOne11111
      https://www.youtube-nocookie.com/embed/VidThree333
    `;
    expect(extractYouTubeEmbedIds(raw)).toEqual(["VidOne11111", "VidTwo22222", "VidThree333"]);
  });

  it("builds sanitized nocookie iframes and normalizes multi-line input", () => {
    const html = buildYouTubeEmbedHtml(["VidOne11111", "VidOne11111", "bad!", "VidTwo22222"]);
    expect(html.split("\n")).toHaveLength(2);
    expect(html).toContain("https://www.youtube-nocookie.com/embed/VidOne11111");
    expect(html).toContain("https://www.youtube-nocookie.com/embed/VidTwo22222");

    const normalized = normalizeVideoEmbedInput("https://youtu.be/FirstVid111\nwww.youtube.com/watch?v=SecondVid22");
    expect(extractYouTubeEmbedIds(normalized)).toEqual(["FirstVid111", "SecondVid22"]);
    expect(normalizeVideoEmbedInput("https://vimeo.com/123456")).toBe("");
  });
});

describe("Phase 4E – Bulk actions & live new-leads badge count", () => {
  afterEach(() => {
    setDbAdapterForTest(null);
  });

  it("counts new leads and handles bulk set_status / delete with validation", async () => {
    const db = createInMemoryDb();
    setDbAdapterForTest(db);
    const baseline = await countNewLeads();

    const l1 = await submitLead({
      leadType: "contact",
      fullName: "Khách A",
      email: "a@cic.test",
      phone: "0901000001",
      message: "Test 1",
      website: "",
    });
    const l2 = await submitLead({
      leadType: "pricing",
      fullName: "Khách B",
      email: "b@cic.test",
      phone: "0901000002",
      message: "Test 2",
      website: "",
    });
    expect(l1.ok && l2.ok).toBe(true);
    if (!l1.ok || !l2.ok) return;

    expect(await countNewLeads()).toBe(baseline + 2);

    const emptyErr = await bulkActionLeadsAdmin({ ids: [], action: "delete" });
    expect(emptyErr.ok).toBe(false);
    if (!emptyErr.ok) expect(emptyErr.status).toBe(400);

    const missingStatusErr = await bulkActionLeadsAdmin({ ids: [l1.lead.id], action: "set_status" });
    expect(missingStatusErr.ok).toBe(false);
    if (!missingStatusErr.ok) expect(missingStatusErr.status).toBe(400);

    const moved = await bulkActionLeadsAdmin({
      ids: [l1.lead.id, l1.lead.id],
      action: "set_status",
      status: "processing",
    });
    expect(moved).toEqual({ ok: true, affected: 1 });
    expect(await countNewLeads()).toBe(baseline + 1);

    const deleted = await bulkActionLeadsAdmin({
      ids: [l1.lead.id, l2.lead.id],
      action: "delete",
    });
    expect(deleted).toEqual({ ok: true, affected: 2 });
    expect(await countNewLeads()).toBe(baseline);
  });

  it("handles bulk draft/publish/delete for products and rejects empty input", async () => {
    const db = createInMemoryDb();
    setDbAdapterForTest(db);

    const cat = await createCategoryAdmin({ name: "Danh mục test", slug: "danh-muc-test" });
    expect(cat.ok).toBe(true);
    if (!cat.ok) return;

    const p1 = await createProductAdmin({ name: "SP 1", slug: "sp-1", categoryId: cat.item.id });
    const p2 = await createProductAdmin({ name: "SP 2", slug: "sp-2", categoryId: cat.item.id });
    expect(p1.ok && p2.ok).toBe(true);
    if (!p1.ok || !p2.ok) return;

    const invalid = await bulkActionProductsAdmin({ ids: [], action: "draft" });
    expect(invalid.ok).toBe(false);

    expect(await bulkActionProductsAdmin({ ids: [p1.item.id, p2.item.id], action: "draft" })).toEqual({
      ok: true,
      affected: 2,
    });
    expect(await bulkActionProductsAdmin({ ids: [p1.item.id], action: "publish" })).toEqual({
      ok: true,
      affected: 1,
    });
    expect(await bulkActionProductsAdmin({ ids: [p1.item.id, p2.item.id], action: "delete" })).toEqual({
      ok: true,
      affected: 2,
    });
  });

  it("handles bulk draft/publish/delete for articles and rejects empty input", async () => {
    const db = createInMemoryDb();
    setDbAdapterForTest(db);

    await db.insertOne("article_categories", {
      id: "1",
      legacy_id: 1,
      slug: "tin-tuc",
      name: "Tin tức",
      is_news_root: true,
      sort_order: 1,
      status: "published",
      en_status: "none",
      en_data: {},
    });

    const a1 = await createArticleAdmin({ title: "Bài 1", slug: "bai-1", categoryId: "1" });
    const a2 = await createArticleAdmin({ title: "Bài 2", slug: "bai-2", categoryId: "1" });
    expect(a1.ok && a2.ok).toBe(true);
    if (!a1.ok || !a2.ok) return;

    const invalid = await bulkActionArticlesAdmin({ ids: [], action: "publish" });
    expect(invalid.ok).toBe(false);

    expect(await bulkActionArticlesAdmin({ ids: [a1.item.id, a2.item.id], action: "draft" })).toEqual({
      ok: true,
      affected: 2,
    });
    expect(await bulkActionArticlesAdmin({ ids: [a2.item.id], action: "publish" })).toEqual({
      ok: true,
      affected: 1,
    });
    expect(await bulkActionArticlesAdmin({ ids: [a1.item.id, a2.item.id], action: "delete" })).toEqual({
      ok: true,
      affected: 2,
    });
  });
});
