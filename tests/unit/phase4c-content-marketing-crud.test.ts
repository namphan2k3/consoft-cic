import { afterEach, describe, expect, it } from "vitest";
import { setDbAdapterForTest, type DbAdapter, type DbRow } from "@/lib/db-client";
import {
  createArticleAdmin,
  createArticleCategoryAdmin,
  deleteArticleAdmin,
  deleteArticleCategoryAdmin,
  listNews,
  updateArticleAdmin,
  updateArticleCategoryAdmin,
} from "@/features/articles/service";
import { dbArticleRepo } from "@/features/articles/db.repo";
import {
  createPageAdmin,
  deletePageAdmin,
  updatePageAdmin,
} from "@/features/pages/service";
import { dbPageRepo } from "@/features/pages/db.repo";
import {
  createBannerAdmin,
  deleteBannerAdmin,
  updateBannerAdmin,
} from "@/features/banners/service";
import { dbBannerRepo } from "@/features/banners/db.repo";
import {
  createPartnerAdmin,
  deletePartnerAdmin,
  updatePartnerAdmin,
} from "@/features/partners/service";
import { dbPartnerRepo } from "@/features/partners/db.repo";
import {
  createSupportAdmin,
  deleteSupportAdmin,
  normalizePhoneHref,
  normalizeZaloUrl,
  updateSupportAdmin,
} from "@/features/supports/service";
import { dbSupportRepo } from "@/features/supports/db.repo";

function createInMemoryDb(): { adapter: DbAdapter; updateCalls: Array<{ table: string; values: DbRow }> } {
  const store = new Map<string, DbRow[]>();
  const updateCalls: Array<{ table: string; values: DbRow }> = [];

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
    for (const k of ["en_data", "extra_json"]) {
      if (typeof out[k] === "string") {
        try {
          out[k] = JSON.parse(out[k] as string);
        } catch {
          // leave as string
        }
      }
    }
    return out;
  };

  const adapter: DbAdapter = {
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
      updateCalls.push({ table, values });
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

  return { adapter, updateCalls };
}

describe("Phase 4C – Articles, Pages, Banners, Partners & Supports CRUD", () => {
  afterEach(() => {
    setDbAdapterForTest(null);
  });

  it("handles article categories, newest-first listNews sorting, XSS sanitization & atomic PATCH", async () => {
    const { adapter, updateCalls } = createInMemoryDb();
    setDbAdapterForTest(adapter);

    // Seed root news category id="1"
    await adapter.insertOne("article_categories", {
      id: "1",
      slug: "tin-tuc",
      name: "Tin tức",
      is_news_root: true,
      sort_order: 0,
      status: "published",
      en_status: "none",
      en_data: {},
    });

    // Cannot delete root news category
    const blockedDel = await deleteArticleCategoryAdmin("1");
    expect(blockedDel.ok).toBe(false);

    const cat = await createArticleCategoryAdmin({
      name: "Sự kiện BIM 4C",
      isNewsRoot: true,
      enData: { name: "BIM Events 4C" },
    });
    expect(cat.ok).toBe(true);
    if (!cat.ok) return;
    expect(cat.item.slug).toBe("su-kien-bim-4c");

    // Circular parenting blocked
    const selfLoop = await updateArticleCategoryAdmin(cat.item.id, { parentId: cat.item.id });
    expect(selfLoop.ok).toBe(false);

    // Create older & newer articles across root + new isNewsRoot category
    const oldArt = await createArticleAdmin({
      title: "Bài cũ 4C",
      categoryId: "1",
      publishedAt: "2024-01-10",
      contentHtml: "<p>Old</p>",
    });
    const newArt = await createArticleAdmin({
      title: "Bài mới 4C",
      categoryId: cat.item.id,
      publishedAt: "2026-12-23",
      contentHtml: '<p onclick="evil()">New</p><script>alert(1)</script>',
      enData: { title: "New Article 4C", contentHtml: "<p>EN body</p>" },
    });
    expect(oldArt.ok && newArt.ok).toBe(true);
    if (!oldArt.ok || !newArt.ok) return;
    expect(newArt.item.contentHtml).toBe("<p>New</p>");
    expect(newArt.item.enStatus).toBe("legacy_import");

    // listNews sorts newest first and includes isNewsRoot category
    const newsPage = await listNews(1, 500);
    const titles = newsPage.items.map((a) => a.title);
    expect(titles[0]).toBe("Bài mới 4C");
    expect(titles.indexOf("Bài cũ 4C")).toBeGreaterThan(titles.indexOf("Bài mới 4C"));

    // Atomic partial PATCH on articles DB repo only sends changed column
    const dbArt = await dbArticleRepo.create({
      categoryId: "1",
      categorySlug: "tin-tuc",
      slug: "db-art-4c-test",
      title: "DB Art 4C",
      sapo: "",
      contentHtml: "<p>Keep me</p>",
      imageUrl: "",
      sortOrder: 10,
      status: "published",
      publishedAt: "2026-12-23",
      seo: { title: "", description: "", keywords: "" },
      enStatus: "none",
      enData: { title: "", sapo: "", contentHtml: "", seo: { title: "", description: "", keywords: "" } },
    });
    await dbArticleRepo.update(dbArt.id, { status: "draft" });
    expect(updateCalls.at(-1)).toEqual({ table: "articles", values: { status: "draft" } });

    const patched = await updateArticleAdmin(newArt.item.id, { sortOrder: 2 });
    expect(patched.ok).toBe(true);
    if (!patched.ok) return;
    expect(patched.item.contentHtml).toBe("<p>New</p>");

    // Lower sortOrder takes priority over newer publishedAt (matching legacy position ASC)
    const prioritizedOld = await updateArticleAdmin(oldArt.item.id, { sortOrder: 1 });
    expect(prioritizedOld.ok).toBe(true);
    const reordered = await listNews(1, 500);
    expect(reordered.items[0]?.title).toBe("Bài cũ 4C");
    expect(reordered.items[1]?.title).toBe("Bài mới 4C");

    expect(await deleteArticleAdmin(oldArt.item.id)).toBe(true);
    expect(await deleteArticleAdmin(newArt.item.id)).toBe(true);
    const delCat = await deleteArticleCategoryAdmin(cat.item.id);
    expect(delCat.ok).toBe(true);
  });

  it("protects core static pages and sanitizes extraJson & contentHtml", async () => {
    const { adapter, updateCalls } = createInMemoryDb();
    setDbAdapterForTest(adapter);

    await adapter.insertOne("pages", {
      id: "48",
      slug: "contact",
      title: "Liên hệ",
      content_html: "",
      extra_json: {},
      status: "published",
      en_status: "none",
      en_data: {},
    });

    const delCore = await deletePageAdmin("48");
    expect(delCore.ok).toBe(false);
    const renameCore = await updatePageAdmin("48", { slug: "other-slug" });
    expect(renameCore.ok).toBe(false);

    const created = await createPageAdmin({
      title: "Chính sách bảo mật 4C",
      contentHtml: "<p>Safe</p><script>bad()</script>",
      extraJson: { hnHtml: '<div onclick="x()">HN</div>', hnHtmlEn: "", hcmHtml: "", hcmHtmlEn: "" },
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    expect(created.item.contentHtml).toBe("<p>Safe</p>");
    expect(created.item.extraJson.hnHtml).toBe("<div>HN</div>");

    const dbPage = await dbPageRepo.create({
      slug: "db-page-4c",
      title: "DB Page 4C",
      contentHtml: "<p>Keep</p>",
      extraJson: { hnHtml: "", hnHtmlEn: "", hcmHtml: "", hcmHtmlEn: "" },
      status: "published",
      seo: { title: "", description: "", keywords: "" },
      enStatus: "none",
      enData: { title: "", contentHtml: "", seo: { title: "", description: "", keywords: "" } },
    });
    await dbPageRepo.update(dbPage.id, { status: "draft" });
    expect(updateCalls.at(-1)).toEqual({ table: "pages", values: { status: "draft" } });

    const del = await deletePageAdmin(created.item.id);
    expect(del.ok).toBe(true);
  });

  it("validates URLs and executes atomic partial updates for banners, partners and supports", async () => {
    const { adapter, updateCalls } = createInMemoryDb();
    setDbAdapterForTest(adapter);

    // Unsafe URLs rejected
    expect((await createBannerAdmin({ imageUrl: "javascript:alert(1)" })).ok).toBe(false);
    expect((await createBannerAdmin({ imageUrl: "/uploads/a.jpg", linkUrl: "javascript:alert(1)" })).ok).toBe(false);
    expect((await createPartnerAdmin({ name: "Bad", logoUrl: "/uploads/l.png", websiteUrl: "javascript:x()" })).ok).toBe(false);

    const banner = await createBannerAdmin({
      groupKey: "hero_slide",
      title: "Slide 4C",
      imageUrl: "/uploads/hero.jpg",
      linkUrl: "/san-pham",
      sortOrder: 0,
    });
    expect(banner.ok).toBe(true);
    if (!banner.ok) return;
    const dbBan = await dbBannerRepo.create({
      groupKey: "hero_slide",
      title: "DB Ban",
      description: "",
      imageUrl: "/uploads/hero.jpg",
      linkUrl: "/san-pham",
      sortOrder: 0,
      status: "published",
      enData: { title: "", description: "" },
    });
    await dbBannerRepo.update(dbBan.id, { sortOrder: 5 });
    expect(updateCalls.at(-1)).toEqual({ table: "banners", values: { sort_order: 5 } });
    expect((await updateBannerAdmin(banner.item.id, { status: "draft" })).ok).toBe(true);
    expect(await deleteBannerAdmin(banner.item.id)).toBe(true);

    const partner = await createPartnerAdmin({
      name: "Đối tác 4C",
      logoUrl: "/uploads/logo.png",
      websiteUrl: "https://cic.com.vn",
    });
    expect(partner.ok).toBe(true);
    if (!partner.ok) return;
    const dbPrt = await dbPartnerRepo.create({
      name: "DB Partner",
      logoUrl: "/uploads/logo.png",
      websiteUrl: "https://cic.com.vn",
      sortOrder: 1,
      status: "published",
    });
    await dbPartnerRepo.update(dbPrt.id, { status: "draft" });
    expect(updateCalls.at(-1)).toEqual({ table: "partners", values: { status: "draft" } });
    expect((await updatePartnerAdmin(partner.item.id, { sortOrder: 2 })).ok).toBe(true);
    expect(await deletePartnerAdmin(partner.item.id)).toBe(true);

    // Support auto-normalizes phoneHref & zalo
    expect(normalizePhoneHref("0912 345 678")).toBe("tel:0912345678");
    expect(normalizeZaloUrl("0912 345 678")).toBe("https://zalo.me/0912345678");
    expect(normalizeZaloUrl("javascript:alert(1)")).toBeNull();

    const sup = await createSupportAdmin({
      fullName: "Nguyễn Test 4C",
      region: "north",
      phone: "0912 345 678",
      zalo: "0912345678",
      email: "test4c@cic.com.vn",
    });
    expect(sup.ok).toBe(true);
    if (!sup.ok) return;
    expect(sup.item.phoneHref).toBe("tel:0912345678");
    expect(sup.item.zalo).toBe("https://zalo.me/0912345678");

    const dbSup = await dbSupportRepo.create({
      fullName: "DB Sup",
      region: "north",
      phone: "0912345678",
      phoneHref: "tel:0912345678",
      email: "a@cic.com.vn",
      zalo: "https://zalo.me/0912345678",
      sortOrder: 1,
      status: "published",
    });
    await dbSupportRepo.update(dbSup.id, { status: "draft" });
    expect(updateCalls.at(-1)).toEqual({ table: "supports", values: { status: "draft" } });
    expect((await updateSupportAdmin(sup.item.id, { phone: "0988 000 111" })).ok).toBe(true);
    expect(await deleteSupportAdmin(sup.item.id)).toBe(true);
  });
});
