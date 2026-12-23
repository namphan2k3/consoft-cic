import { afterEach, describe, expect, it } from "vitest";
import { setDbAdapterForTest, type DbAdapter, type DbRow } from "@/lib/db-client";
import {
  isSafeImageUrl,
  isSafeLinkUrl,
  normalizeVideoEmbedInput,
  sanitizeHtml,
} from "@/lib/sanitize-html";
import {
  createCategoryAdmin,
  deleteCategoryAdmin,
  updateCategoryAdmin,
} from "@/features/categories/service";
import {
  createProductAdmin,
  createProductFeatureAdmin,
  deleteProductAdmin,
  deleteProductFeatureAdmin,
  updateProductAdmin,
  updateProductFeatureAdmin,
} from "@/features/products/service";
import { dbCategoryRepo } from "@/features/categories/db.repo";
import { dbProductRepo } from "@/features/products/db.repo";

function createInMemoryDb(): DbAdapter {
  const store = new Map<string, DbRow[]>();
  const tableRows = (name: string) => {
    let arr = store.get(name);
    if (!arr) {
      arr = [];
      store.set(name, arr);
    }
    return arr;
  };
  const matches = (row: DbRow, where?: Record<string, string | number | boolean | null>) => {
    if (!where) return true;
    return Object.entries(where).every(([k, v]) =>
      v === null ? row[k] == null : row[k] === v,
    );
  };
  const parseJsonFields = (row: DbRow): DbRow => {
    const out: DbRow = { ...row };
    for (const k of ["en_data", "documents_json", "sub_tabs_json"]) {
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

  return {
    async selectAll(table, options) {
      return tableRows(table).filter((r) => matches(r, options?.where));
    },
    async selectOne(table, where) {
      return tableRows(table).find((r) => matches(r, where)) ?? null;
    },
    async insertOne(table, values) {
      const row = parseJsonFields(values);
      tableRows(table).push(row);
      return row;
    },
    async upsertOne(table, values, conflictCol) {
      const arr = tableRows(table);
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
      const arr = tableRows(table);
      const idx = arr.findIndex((r) => matches(r, where));
      if (idx === -1) return null;
      arr[idx] = { ...arr[idx], ...parseJsonFields(values) };
      return arr[idx];
    },
    async deleteOne(table, where) {
      const arr = tableRows(table);
      const idx = arr.findIndex((r) => matches(r, where));
      if (idx === -1) return false;
      arr.splice(idx, 1);
      return true;
    },
    async count(table, where) {
      return tableRows(table).filter((r) => matches(r, where)).length;
    },
  };
}

describe("Phase 4B – Categories, Products, Features CRUD & RichText Safety", () => {
  afterEach(() => {
    setDbAdapterForTest(null);
  });

  it("normalizes YouTube URLs/iframes and blocks unsafe link/image URLs", () => {
    expect(normalizeVideoEmbedInput("https://www.youtube.com/watch?v=2povDdw2pTQ")).toContain(
      "https://www.youtube-nocookie.com/embed/2povDdw2pTQ",
    );
    expect(normalizeVideoEmbedInput("https://youtu.be/2povDdw2pTQ")).toContain(
      "https://www.youtube-nocookie.com/embed/2povDdw2pTQ",
    );
    expect(normalizeVideoEmbedInput("https://evil.example.com/video.mp4")).toBe("");
    expect(
      normalizeVideoEmbedInput('<iframe src="https://evil.com/embed/1"></iframe><script>alert(1)</script>'),
    ).toBe("");

    expect(isSafeLinkUrl("https://cic.com.vn")).toBe(true);
    expect(isSafeLinkUrl("/san-pham")).toBe(true);
    expect(isSafeLinkUrl("mailto:info@cic.com.vn")).toBe(true);
    expect(isSafeLinkUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeLinkUrl("data:text/html,<script>alert(1)</script>")).toBe(false);

    expect(isSafeImageUrl("/uploads/products/test.png")).toBe(true);
    expect(isSafeImageUrl("https://consoft.vn/uploads/a.jpg")).toBe(true);
    expect(isSafeImageUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeImageUrl("//evil.com/a.png")).toBe(false);

    const clean = sanitizeHtml('<script>alert(1)</script><p onclick="bad()">Safe text</p>');
    expect(clean).toBe("<p>Safe text</p>");
  });

  it("enforces category CRUD, atomic partial PATCH and blocks circular parenting", async () => {
    setDbAdapterForTest(createInMemoryDb());

    const parent = await createCategoryAdmin({
      name: "Phần mềm Kết cấu 4B Test",
      summary: "Nhóm kết cấu",
      descriptionHtml: "<p>Mô tả gốc</p><script>x()</script>",
      enData: { name: "Structural", summary: "", descriptionHtml: "<p>EN desc</p>", seo: {} },
    });
    expect(parent.ok).toBe(true);
    if (!parent.ok) return;
    expect(parent.item.slug).toBe("phan-mem-ket-cau-4b-test");
    expect(parent.item.descriptionHtml).toBe("<p>Mô tả gốc</p>");
    expect(parent.item.enStatus).toBe("legacy_import");

    // Duplicate slug rejected
    const dup = await createCategoryAdmin({ name: "Phần mềm Kết cấu 4B Test" });
    expect(dup.ok).toBe(false);

    const child = await createCategoryAdmin({
      name: "Nhóm con CSI 4B Test",
      parentId: parent.item.id,
    });
    expect(child.ok).toBe(true);
    if (!child.ok) return;

    // Circular parenting blocked
    const selfLoop = await updateCategoryAdmin(parent.item.id, { parentId: parent.item.id });
    expect(selfLoop.ok).toBe(false);
    const childLoop = await updateCategoryAdmin(parent.item.id, { parentId: child.item.id });
    expect(childLoop.ok).toBe(false);

    // Atomic partial PATCH preserves descriptionHtml & enData
    const patched = await updateCategoryAdmin(parent.item.id, { status: "draft", sortOrder: 5 });
    expect(patched.ok).toBe(true);
    if (!patched.ok) return;
    expect(patched.item.status).toBe("draft");
    expect(patched.item.sortOrder).toBe(5);
    expect(patched.item.descriptionHtml).toBe("<p>Mô tả gốc</p>");
    expect(patched.item.enData.name).toBe("Structural");

    expect(await deleteCategoryAdmin(child.item.id)).toEqual({ ok: true });
    expect(await deleteCategoryAdmin(parent.item.id)).toEqual({ ok: true });
  });

  it("supports full product & feature CRUD with atomic PATCH preserving HTML/subTabs", async () => {
    setDbAdapterForTest(createInMemoryDb());

    const cat = await createCategoryAdmin({ name: "CSI 4B Test" });
    expect(cat.ok).toBe(true);
    if (!cat.ok) return;

    const prod = await createProductAdmin({
      name: "SAP2000 Pro 4B Test",
      categoryId: cat.item.id,
      code: "CSI-SAP",
      descriptionHtml: '<h2>Tổng quan</h2><script>bad()</script>',
      systemConfigHtml: "<p>RAM 16GB</p>",
      videoEmbedHtml: "https://youtu.be/2povDdw2pTQ",
      documents: [{ filename: "Brochure", url: "/uploads/doc.pdf", type: "pdf" }],
      enData: { name: "SAP2000 Pro EN", descriptionHtml: "<p>Overview EN</p>" },
    });
    expect(prod.ok).toBe(true);
    if (!prod.ok) return;
    expect(prod.item.categorySlug).toBe("csi-4b-test");
    expect(prod.item.descriptionHtml).toBe("<h2>Tổng quan</h2>");
    expect(prod.item.videoEmbedHtml).toContain("youtube-nocookie.com/embed/2povDdw2pTQ");

    // Atomic toggle keeps HTML, docs, video, EN intact
    const toggled = await updateProductAdmin(prod.item.id, { isFeaturedHome: true });
    expect(toggled.ok).toBe(true);
    if (!toggled.ok) return;
    expect(toggled.item.isFeaturedHome).toBe(true);
    expect(toggled.item.documents.length).toBe(1);
    expect(toggled.item.enData.name).toBe("SAP2000 Pro EN");

    const feat = await createProductFeatureAdmin(prod.item.id, {
      title: "Phân tích phi tuyến",
      contentHtml: "<p>Chi tiết</p><img src='/a.png' onerror='alert(1)' />",
      subTabs: [{ title: "Hình 1", imageUrl: "/uploads/1.png", caption: "Ghi chú", titleEn: "Fig 1", captionEn: "Note" }],
      enData: { title: "Nonlinear Analysis", contentHtml: "<p>Details EN</p>" },
    });
    expect(feat.ok).toBe(true);
    if (!feat.ok) return;
    expect(feat.item.contentHtml).not.toContain("onerror");

    const featPatched = await updateProductFeatureAdmin(prod.item.id, feat.item.id, {
      sortOrder: 3,
      status: "draft",
    });
    expect(featPatched.ok).toBe(true);
    if (!featPatched.ok) return;
    expect(featPatched.item.sortOrder).toBe(3);
    expect(featPatched.item.subTabs.length).toBe(1);
    expect(featPatched.item.enData.title).toBe("Nonlinear Analysis");

    expect(await deleteProductFeatureAdmin(prod.item.id, feat.item.id)).toBe(true);
    expect(await deleteProductAdmin(prod.item.id)).toBe(true);
    expect(await deleteCategoryAdmin(cat.item.id)).toEqual({ ok: true });
  });

  it("executes strictly partial column updates in dbCategoryRepo and dbProductRepo", async () => {
    const updateCalls: Array<{ table: string; values: DbRow }> = [];
    const base = createInMemoryDb();
    setDbAdapterForTest({
      ...base,
      async updateOne(table, where, values) {
        updateCalls.push({ table, values });
        return base.updateOne(table, where, values);
      },
    });

    const cat = await dbCategoryRepo.create({
      slug: "db-cat-4b",
      name: "DB Cat",
      parentId: null,
      summary: "sum",
      descriptionHtml: "<p>keep me</p>",
      bannerUrl: "",
      showProductsInMenu: false,
      showHome: false,
      sortOrder: 10,
      status: "published",
      seo: { title: "T", description: "D", keywords: "K" },
      enStatus: "legacy_import",
      enData: { name: "EN Cat", summary: "", descriptionHtml: "<p>EN</p>", seo: { title: "", description: "", keywords: "" } },
    });
    await dbCategoryRepo.update(cat.id, { status: "draft" });
    expect(updateCalls.at(-1)).toEqual({ table: "categories", values: { status: "draft" } });

    const prod = await dbProductRepo.create({
      slug: "db-prod-4b",
      categoryId: cat.id,
      categorySlug: cat.slug,
      name: "DB Prod",
      code: "P1",
      shortFeature: "short",
      descriptionHtml: "<p>rich</p>",
      systemConfigHtml: "<p>cfg</p>",
      videoEmbedHtml: "",
      bannerUrl: "",
      imageUrl: "",
      documents: [],
      downloadFile: "",
      isFeaturedHome: false,
      sortOrder: 5,
      status: "published",
      seo: { title: "T", description: "D", keywords: "K" },
      enStatus: "none",
      enData: { name: "", shortFeature: "", descriptionHtml: "", systemConfigHtml: "", documents: [], seo: { title: "", description: "", keywords: "" } },
    });
    await dbProductRepo.update(prod.id, { isFeaturedHome: true });
    expect(updateCalls.at(-1)).toEqual({ table: "products", values: { is_featured_home: true } });

    const feat = await dbProductRepo.createFeature(prod.id, {
      slug: "db-feat-4b",
      title: "DB Feat",
      contentHtml: "<p>feat</p>",
      iconUrl: "",
      subTabs: [],
      sortOrder: 1,
      status: "published",
      enStatus: "none",
      enData: { title: "", contentHtml: "" },
    });
    await dbProductRepo.updateFeature(feat.id, { sortOrder: 9 });
    expect(updateCalls.at(-1)).toEqual({ table: "product_features", values: { sort_order: 9 } });
  });
});
