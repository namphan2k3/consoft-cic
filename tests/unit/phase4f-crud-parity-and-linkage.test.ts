import { afterEach, describe, expect, it } from "vitest";
import { setDbAdapterForTest, type DbAdapter, type DbRow } from "@/lib/db-client";
import {
  bulkActionCategoriesAdmin,
  createCategoryAdmin,
  deleteCategoryAdmin,
  updateCategoryAdmin,
} from "@/features/categories/service";
import {
  bulkActionProductsAdmin,
  createProductAdmin,
  getProductDetailWithFeatures,
  listPublishedProducts,
  updateProductAdmin,
} from "@/features/products/service";
import {
  bulkActionArticlesAdmin,
  createArticleAdmin,
  createArticleCategoryAdmin,
  deleteArticleCategoryAdmin,
  getArticleBySlug,
  listNews,
  updateArticleAdmin,
  updateArticleCategoryAdmin,
} from "@/features/articles/service";
import {
  bulkActionPagesAdmin,
  createPageAdmin,
} from "@/features/pages/service";
import {
  bulkActionBannersAdmin,
  createBannerAdmin,
} from "@/features/banners/service";
import {
  bulkActionPartnersAdmin,
  createPartnerAdmin,
} from "@/features/partners/service";
import {
  bulkActionSupportsAdmin,
  createSupportAdmin,
} from "@/features/supports/service";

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

describe("Phase 4F – Linkage guards, slug sync, hide cascade & remaining bulk actions", () => {
  afterEach(() => {
    setDbAdapterForTest(null);
  });

  it("blocks category delete with dependencies, syncs product categorySlug, and cascades hide cleanly", async () => {
    const db = createInMemoryDb();
    setDbAdapterForTest(db);

    const parent = await createCategoryAdmin({ name: "Nhóm Cha 4F", slug: "nhom-cha-4f" });
    expect(parent.ok).toBe(true);
    if (!parent.ok) return;

    const child = await createCategoryAdmin({
      name: "Nhóm Con 4F",
      slug: "nhom-con-4f",
      parentId: parent.item.id,
    });
    expect(child.ok).toBe(true);
    if (!child.ok) return;

    const prod = await createProductAdmin({
      name: "SP 4F",
      slug: "sp-4f",
      categoryId: child.item.id,
      status: "published",
    });
    expect(prod.ok).toBe(true);
    if (!prod.ok) return;

    // 1. Delete parent blocked by child category
    const blockedParent = await deleteCategoryAdmin(parent.item.id);
    expect(blockedParent.ok).toBe(false);
    if (!blockedParent.ok && blockedParent.status === 409) {
      expect(blockedParent.dependencies.children).toHaveLength(1);
      expect(blockedParent.dependencies.children[0].id).toBe(child.item.id);
    }

    // 2. Delete child blocked by product
    const blockedChild = await deleteCategoryAdmin(child.item.id);
    expect(blockedChild.ok).toBe(false);
    if (!blockedChild.ok && blockedChild.status === 409) {
      expect(blockedChild.dependencies.products).toHaveLength(1);
      expect(blockedChild.dependencies.products[0].id).toBe(prod.item.id);
    }

    // 3. Bulk delete skips blocked categories
    const bulkSkip = await bulkActionCategoriesAdmin({
      ids: [parent.item.id, child.item.id],
      action: "delete",
    });
    expect(bulkSkip.ok).toBe(false);
    if (!bulkSkip.ok && bulkSkip.status === 409) {
      expect(bulkSkip.blocked).toHaveLength(2);
    }

    // 4. Rename child slug -> syncs product.categorySlug automatically
    const renamed = await updateCategoryAdmin(child.item.id, { slug: "nhom-con-moi" });
    expect(renamed.ok).toBe(true);
    const detailAfterRename = await getProductDetailWithFeatures("sp-4f");
    expect(detailAfterRename?.product.categorySlug).toBe("nhom-con-moi");

    // 5. Hiding ancestor parent hides descendant product on storefront without mutating product.status
    await updateCategoryAdmin(parent.item.id, { status: "draft" });
    expect(await getProductDetailWithFeatures("sp-4f")).toBeNull();
    expect((await listPublishedProducts()).some((p) => p.id === prod.item.id)).toBe(false);

    // Re-enabling ancestor restores visibility automatically
    await updateCategoryAdmin(parent.item.id, { status: "published" });
    expect((await getProductDetailWithFeatures("sp-4f"))?.product.status).toBe("published");

    // 6. Unlink product via bulkActionProductsAdmin('unlink_category') + unlink child -> delete succeeds
    const unlinkedProd = await bulkActionProductsAdmin({
      ids: [prod.item.id],
      action: "unlink_category",
    });
    expect(unlinkedProd).toEqual({ ok: true, affected: 1 });
    await updateCategoryAdmin(child.item.id, { parentId: null });
    expect(await deleteCategoryAdmin(parent.item.id)).toEqual({ ok: true });
    expect(await deleteCategoryAdmin(child.item.id)).toEqual({ ok: true });

    // Cleanup product
    await updateProductAdmin(prod.item.id, { status: "draft" });
  });

  it("blocks article category delete, syncs article categorySlug, cascades hide, and moves articles to Tin tức", async () => {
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

    const cat = await createArticleCategoryAdmin({
      name: "Sự kiện 4F",
      slug: "su-kien-4f",
      isNewsRoot: true,
    });
    expect(cat.ok).toBe(true);
    if (!cat.ok) return;

    const art = await createArticleAdmin({
      title: "Bài 4F",
      slug: "bai-4f",
      categoryId: cat.item.id,
      status: "published",
    });
    expect(art.ok).toBe(true);
    if (!art.ok) return;

    // Delete blocked by article
    const blocked = await deleteArticleCategoryAdmin(cat.item.id);
    expect(blocked.ok).toBe(false);
    if (!blocked.ok && blocked.status === 409) {
      expect(blocked.dependencies.articles).toHaveLength(1);
    }

    // Rename category slug syncs article.categorySlug
    await updateArticleCategoryAdmin(cat.item.id, { slug: "su-kien-moi" });
    expect((await getArticleBySlug("bai-4f"))?.categorySlug).toBe("su-kien-moi");

    // Hiding article category hides its articles on storefront
    await updateArticleCategoryAdmin(cat.item.id, { status: "draft" });
    expect(await getArticleBySlug("bai-4f")).toBeNull();
    expect((await listNews(1, 20)).items.some((a) => a.id === art.item.id)).toBe(false);

    // Move article to Tin tức via bulk action -> delete category now succeeds
    const moved = await bulkActionArticlesAdmin({
      ids: [art.item.id],
      action: "move_category",
      targetCategoryId: "1",
    });
    expect(moved).toEqual({ ok: true, affected: 1 });
    expect((await getArticleBySlug("bai-4f"))?.categoryId).toBe("1");
    expect(await deleteArticleCategoryAdmin(cat.item.id)).toEqual({ ok: true });
    await updateArticleAdmin(art.item.id, { status: "draft" });
  });

  it("supports bulk actions on pages (protecting core pages), banners, partners, and supports", async () => {
    const db = createInMemoryDb();
    setDbAdapterForTest(db);

    await db.insertOne("pages", {
      id: "page-contact",
      legacy_id: 1,
      slug: "contact",
      title: "Liên hệ",
      content_html: "",
      extra_json: {},
      status: "published",
      seo_title: "",
      seo_description: "",
      seo_keywords: "",
      en_status: "none",
      en_data: {},
    });
    const customPage = await createPageAdmin({ title: "Trang phụ 4F", slug: "trang-phu-4f" });
    expect(customPage.ok).toBe(true);
    if (!customPage.ok) return;

    const blockedPageDel = await bulkActionPagesAdmin({
      ids: ["45", customPage.item.id],
      action: "delete",
    });
    expect(blockedPageDel.ok).toBe(false);
    expect(await bulkActionPagesAdmin({ ids: [customPage.item.id], action: "draft" })).toEqual({
      ok: true,
      affected: 1,
    });
    expect(await bulkActionPagesAdmin({ ids: [customPage.item.id], action: "delete" })).toEqual({
      ok: true,
      affected: 1,
    });

    const b1 = await createBannerAdmin({
      title: "B1",
      groupKey: "hero_slide",
      imageUrl: "/uploads/banners/b1.jpg",
    });
    const b2 = await createBannerAdmin({
      title: "B2",
      groupKey: "hero_slide",
      imageUrl: "/uploads/banners/b2.jpg",
    });
    expect(b1.ok && b2.ok).toBe(true);
    if (!b1.ok || !b2.ok) return;
    expect(await bulkActionBannersAdmin({ ids: [b1.item.id, b2.item.id], action: "draft" })).toEqual({
      ok: true,
      affected: 2,
    });
    expect(await bulkActionBannersAdmin({ ids: [b1.item.id, b2.item.id], action: "delete" })).toEqual({
      ok: true,
      affected: 2,
    });

    const p1 = await createPartnerAdmin({ name: "P1", logoUrl: "/uploads/partners/p1.png" });
    expect(p1.ok).toBe(true);
    if (!p1.ok) return;
    expect(await bulkActionPartnersAdmin({ ids: [p1.item.id], action: "draft" })).toEqual({
      ok: true,
      affected: 1,
    });
    expect(await bulkActionPartnersAdmin({ ids: [p1.item.id], action: "delete" })).toEqual({
      ok: true,
      affected: 1,
    });

    const s1 = await createSupportAdmin({
      fullName: "Hỗ trợ 1",
      region: "north",
      phone: "0901000111",
    });
    expect(s1.ok).toBe(true);
    if (!s1.ok) return;
    expect(await bulkActionSupportsAdmin({ ids: [s1.item.id], action: "draft" })).toEqual({
      ok: true,
      affected: 1,
    });
    expect(await bulkActionSupportsAdmin({ ids: [s1.item.id], action: "delete" })).toEqual({
      ok: true,
      affected: 1,
    });
  });
});
