import { afterEach, describe, expect, it } from "vitest";
import { setDbAdapterForTest, type DbAdapter, type DbRow } from "@/lib/db-client";
import { AUDIT_ACTION_LABELS, AUDIT_ENTITY_LABELS, formatFileSize } from "@/lib/admin-labels";
import { validateUploadBuffer } from "@/features/media/service";
import { dbMediaRepo } from "@/features/media/db.repo";
import {
  createRedirectAdmin,
  deleteRedirectAdmin,
  findRedirectRule,
  updateRedirectAdmin,
} from "@/features/redirects/service";
import { dbRedirectRepo } from "@/features/redirects/db.repo";
import { updateSiteSettingsAdmin } from "@/features/settings/service";
import { dbSettingsRepo } from "@/features/settings/db.repo";
import {
  createAdminUserAdmin,
  deleteAdminUserAdmin,
  updateAdminUserAdmin,
} from "@/features/admin-users/service";

const PNG_1X1 = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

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
    for (const k of ["value_json"]) {
      if (typeof out[k] === "string") {
        try {
          out[k] = JSON.parse(out[k] as string);
        } catch {
          // leave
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

describe("Phase 4D – Media Upload Safety, Redirects, Settings, RBAC Users & Audit Labels", () => {
  afterEach(() => {
    setDbAdapterForTest(null);
  });

  it("validates upload magic bytes, rejects SVG/fake PNG/oversized files & maps media_assets", async () => {
    const okPng = validateUploadBuffer("Ảnh sản phẩm 01.png", PNG_1X1);
    expect(okPng.ok).toBe(true);
    if (okPng.ok) {
      expect(okPng.mimeType).toBe("image/png");
      expect(okPng.safeName).toMatch(/anh-san-pham-01\.png$/);
    }

    // Reject SVG
    const svg = validateUploadBuffer("evil.svg", Buffer.from("<svg><script>alert(1)</script></svg>"));
    expect(svg.ok).toBe(false);

    // Reject PHP disguised as PNG (magic bytes mismatch)
    const fakePng = validateUploadBuffer("shell.png", Buffer.from("<?php echo 1; ?>"));
    expect(fakePng.ok).toBe(false);

    // Reject empty or > 5 MB
    expect(validateUploadBuffer("empty.png", Buffer.alloc(0)).ok).toBe(false);
    const bigBuf = Buffer.alloc(5 * 1024 * 1024 + 10);
    PNG_1X1.copy(bigBuf);
    expect(validateUploadBuffer("huge.png", bigBuf).ok).toBe(false);

    const { adapter } = createInMemoryDb();
    setDbAdapterForTest(adapter);
    const created = await dbMediaRepo.create({
      objectPath: "cms/general/test.png",
      legacyPath: "",
      bucket: "consoft-media",
      mimeType: "image/png",
      sizeBytes: PNG_1X1.byteLength,
      sha256: "abc",
      status: "published",
    });
    expect(created.publicUrl).toBe("/uploads/cms/general/test.png");
    expect(await dbMediaRepo.delete(created.id)).toBe(true);
  });

  it("enforces redirect CRUD, blocks loops/unsafe targets & runs atomic partial updates", async () => {
    const { adapter, updateCalls } = createInMemoryDb();
    setDbAdapterForTest(adapter);

    // Loop & unsafe blocked
    expect((await createRedirectAdmin({ sourcePath: "/a.html", destinationPath: "/a.html" })).ok).toBe(false);
    expect((await createRedirectAdmin({ sourcePath: "/b.html", destinationPath: "javascript:alert(1)" })).ok).toBe(false);

    const created = await createRedirectAdmin({
      sourcePath: "/Test-Redirect-4D.html",
      destinationPath: "/lien-he",
      statusCode: 308,
      isActive: true,
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    expect(created.item.sourcePath).toBe("/test-redirect-4d.html");

    // Duplicate blocked
    expect((await createRedirectAdmin({ sourcePath: "/test-redirect-4d.html", destinationPath: "/san-pham" })).ok).toBe(false);

    const rule = await findRedirectRule("/test-redirect-4d.html");
    expect(rule?.destinationPath).toBe("/lien-he");

    expect((await updateRedirectAdmin(created.item.id, { isActive: false })).ok).toBe(true);
    expect(await findRedirectRule("/test-redirect-4d.html")).toBeNull();
    expect(await deleteRedirectAdmin(created.item.id)).toBe(true);

    // DB repo atomic partial PATCH
    const dbRule = await dbRedirectRepo.create({
      sourcePath: "/db-old.html",
      destinationPath: "/san-pham",
      statusCode: 308,
      isActive: true,
    });
    await dbRedirectRepo.update(dbRule.id, { isActive: false });
    expect(updateCalls.at(-1)).toEqual({ table: "redirects", values: { is_active: false } });
  });

  it("validates settings URLs, protects RBAC self/last super_admin & maps Vietnamese audit labels", async () => {
    const { adapter } = createInMemoryDb();
    setDbAdapterForTest(adapter);

    expect(
      (
        await updateSiteSettingsAdmin({
          siteName: "CIC Test",
          facebookUrl: "javascript:alert(1)",
          hnOffice: {},
          hcmOffice: {},
        })
      ).ok,
    ).toBe(false);

    const saved = await dbSettingsRepo.update({
      siteName: "CIC DB",
      siteNameEn: "CIC DB EN",
      seoTitle: "",
      seoTitleEn: "",
      seoDescription: "",
      seoDescriptionEn: "",
      seoKeywords: "",
      seoKeywordsEn: "",
      hotline: "085 999 9698",
      hotlineSecondary: "",
      telephone: "",
      email: "info@cic.com.vn",
      leadNotificationEmail: "",
      facebookUrl: "https://facebook.com/cic",
      youtubeUrl: "",
      zaloUrl: "",
      hnOffice: { title: "HN", titleEn: "", address: "", addressEn: "", telephone: "", hotline: "", fax: "", email: "" },
      hcmOffice: { title: "HCM", titleEn: "", address: "", addressEn: "", telephone: "", hotline: "", fax: "", email: "" },
    });
    expect(saved.siteName).toBe("CIC DB");

    // Admin users safety checks (mock store)
    const admin1 = await createAdminUserAdmin({
      email: "admin-4d-a@cic.com.vn",
      fullName: "Admin A",
      role: "super_admin",
      password: "StrongPassword!1",
    });
    const admin2 = await createAdminUserAdmin({
      email: "editor-4d-b@cic.com.vn",
      fullName: "Editor B",
      role: "editor",
      password: "StrongPassword!2",
    });
    expect(admin1.ok && admin2.ok).toBe(true);
    if (!admin1.ok || !admin2.ok) return;

    // Cannot self-lock, self-demote, or self-delete
    expect((await updateAdminUserAdmin(admin1.item.id, { isActive: false }, admin1.item.id)).ok).toBe(false);
    expect((await updateAdminUserAdmin(admin1.item.id, { role: "editor" }, admin1.item.id)).ok).toBe(false);
    expect((await deleteAdminUserAdmin(admin1.item.id, admin1.item.id)).ok).toBe(false);

    // Can update & delete non-self editor
    expect((await updateAdminUserAdmin(admin2.item.id, { fullName: "Editor B Updated" }, admin1.item.id)).ok).toBe(true);
    expect((await deleteAdminUserAdmin(admin2.item.id, admin1.item.id)).ok).toBe(true);

    // Cleanup admin1 via different actor id so test store stays clean
    expect((await deleteAdminUserAdmin(admin1.item.id, "cleanup-actor")).ok).toBe(false); // last super_admin blocked!

    // Vietnamese labels
    expect(AUDIT_ACTION_LABELS.UPLOAD).toBe("Tải tệp lên");
    expect(AUDIT_ENTITY_LABELS.site_settings).toBe("Cài đặt chung");
    expect(formatFileSize(1024 * 1024 * 2.5)).toBe("2.50 MB");
    expect(formatFileSize(500)).toBe("1 KB");
  });
});
