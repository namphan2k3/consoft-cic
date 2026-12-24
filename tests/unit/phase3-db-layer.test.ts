import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { setDbAdapterForTest, type DbAdapter, type DbRow } from "@/lib/db-client";
import { checkRateLimit, resetRateLimitStoreForTest } from "@/lib/rate-limit";
import { resolveMediaStorageRedirectUrl } from "@/lib/media-storage";
import { dbCategoryRepo, toCategory } from "@/features/categories/db.repo";
import { mockCategoryRepo } from "@/features/categories/mock.repo";
import {
  dbProductRepo,
  toProduct,
  toProductFeature,
} from "@/features/products/db.repo";
import { mockProductRepo } from "@/features/products/mock.repo";
import {
  dbArticleRepo,
  toArticle,
  toArticleCategory,
} from "@/features/articles/db.repo";
import { mockArticleRepo } from "@/features/articles/mock.repo";
import { dbPageRepo, toStaticPage } from "@/features/pages/db.repo";
import { mockPageRepo } from "@/features/pages/mock.repo";
import { dbBannerRepo, toBanner } from "@/features/banners/db.repo";
import { mockBannerRepo } from "@/features/banners/mock.repo";
import { dbPartnerRepo, toPartner } from "@/features/partners/db.repo";
import { mockPartnerRepo } from "@/features/partners/mock.repo";
import { dbSupportRepo, toSupportContact } from "@/features/supports/db.repo";
import { mockSupportRepo } from "@/features/supports/mock.repo";
import { dbSettingsRepo, toSiteSettings } from "@/features/settings/db.repo";
import { mockSettingsRepo } from "@/features/settings/mock.repo";
import { dbLeadRepo, toLead } from "@/features/leads/db.repo";
import { dbRedirectRepo, toRedirectRule } from "@/features/redirects/db.repo";
import { mockRedirectRepo } from "@/features/redirects/mock.repo";

const ROOT_DIR = path.resolve(__dirname, "../..");
const MIGRATIONS_DIR = path.join(ROOT_DIR, "supabase", "migrations");
const MOCK_DIR = path.join(ROOT_DIR, "src", "mocks", "data");

function readMockJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(MOCK_DIR, file), "utf-8")) as T;
}

function createInMemoryAdapter(initialTables: Record<string, DbRow[]>): DbAdapter {
  const store = new Map<string, DbRow[]>(
    Object.entries(initialTables).map(([k, v]) => [k, v.map((r) => ({ ...r }))]),
  );

  function filterRows(table: string, where?: Record<string, string | number | boolean | null>) {
    const rows = store.get(table) ?? [];
    if (!where) return [...rows];
    return rows.filter((row) =>
      Object.entries(where).every(([col, val]) =>
        val === null ? row[col] === null || row[col] === undefined : row[col] === val,
      ),
    );
  }

  return {
    async selectAll(table, options) {
      let rows = filterRows(table, options?.where);
      if (options?.orderBy?.length) {
        rows = [...rows].sort((a, b) => {
          for (const o of options.orderBy ?? []) {
            const av = a[o.column] ?? "";
            const bv = b[o.column] ?? "";
            if (av === bv) continue;
            const cmp = av < bv ? -1 : 1;
            return o.ascending === false ? -cmp : cmp;
          }
          return 0;
        });
      }
      if (options?.limit && options.limit > 0) {
        rows = rows.slice(0, options.limit);
      }
      return rows;
    },
    async selectOne(table, where) {
      return filterRows(table, where)[0] ?? null;
    },
    async insertOne(table, values) {
      const row: DbRow = { ...values, created_at: values.created_at ?? new Date().toISOString() };
      const rows = store.get(table) ?? [];
      rows.unshift(row);
      store.set(table, rows);
      return row;
    },
    async upsertOne(table, values, conflictColumn) {
      const rows = store.get(table) ?? [];
      const idx = rows.findIndex((r) => r[conflictColumn] === values[conflictColumn]);
      const next: DbRow = { ...values };
      if (idx >= 0) {
        rows[idx] = { ...rows[idx], ...next };
        store.set(table, rows);
        return rows[idx];
      }
      rows.push(next);
      store.set(table, rows);
      return next;
    },
    async updateOne(table, where, values) {
      const rows = store.get(table) ?? [];
      const idx = rows.findIndex((row) =>
        Object.entries(where).every(([col, val]) =>
          val === null ? row[col] === null || row[col] === undefined : row[col] === val,
        ),
      );
      if (idx === -1) return null;
      rows[idx] = { ...rows[idx], ...values };
      store.set(table, rows);
      return rows[idx];
    },
    async deleteOne(table, where) {
      const rows = store.get(table) ?? [];
      const idx = rows.findIndex((row) =>
        Object.entries(where).every(([col, val]) =>
          val === null ? row[col] === null || row[col] === undefined : row[col] === val,
        ),
      );
      if (idx === -1) return false;
      rows.splice(idx, 1);
      store.set(table, rows);
      return true;
    },
    async count(table, where) {
      return filterRows(table, where).length;
    },
  };
}

describe("Phase 3 – Isolated `consoft_web` Migrations, DB Repos & Security", () => {
  afterEach(() => {
    setDbAdapterForTest(null);
    resetRateLimitStoreForTest();
  });

  it("ships 7 isolated SQL migrations with RLS enabled on all 16 tables", () => {
    const files = fs
      .readdirSync(MIGRATIONS_DIR)
      .filter((f) => /^\d{4}_.+\.sql$/i.test(f))
      .sort();
    expect(files).toEqual([
      "0001_init_schema_and_enums.sql",
      "0002_catalog_tables.sql",
      "0003_editorial_and_pages.sql",
      "0004_marketing_leads_and_settings.sql",
      "0005_media_admin_and_audit.sql",
      "0006_rls_and_grants.sql",
      "0007_admin_users_legacy_login.sql",
    ]);

    const combined = files
      .map((f) => fs.readFileSync(path.join(MIGRATIONS_DIR, f), "utf-8"))
      .join("\n");

    // No writes/alters targeting outside schemas
    expect(combined).not.toMatch(/\b(?:public|auth|altus_web)\./i);

    const expectedTables = [
      "schema_migrations",
      "categories",
      "products",
      "product_features",
      "article_categories",
      "articles",
      "pages",
      "banners",
      "partners",
      "supports",
      "leads",
      "site_settings",
      "redirects",
      "media_assets",
      "admin_users",
      "audit_logs",
    ];
    for (const tbl of expectedTables) {
      expect(combined).toContain(`ALTER TABLE consoft_web.${tbl} ENABLE ROW LEVEL SECURITY;`);
    }
  });

  it("maps snake_case rows back to exact mock entity shapes (10/10 entities)", async () => {
    const cats = await mockCategoryRepo.findAll();
    const prods = await mockProductRepo.findAll();
    const sap = await mockProductRepo.findBySlug("sap2000");
    expect(sap).not.toBeNull();
    const sapFeatures = await mockProductRepo.findFeaturesByProductId(sap!.id);
    const acats = await mockArticleRepo.findAllCategories();
    const arts = await mockArticleRepo.findAll();
    const pages = await mockPageRepo.findAll();
    const banners = await mockBannerRepo.findAll();
    const partners = await mockPartnerRepo.findAll();
    const supports = await mockSupportRepo.findAll();
    const settings = await mockSettingsRepo.get();
    const leads = readMockJson<Array<Record<string, unknown>>>("leads.json");
    const redirs = await mockRedirectRepo.findAll();

    const firstCat = cats[0];
    expect(
      toCategory({
        id: firstCat.id,
        legacy_id: firstCat.legacyId,
        parent_id: firstCat.parentId,
        slug: firstCat.slug,
        name: firstCat.name,
        summary: firstCat.summary,
        description_html: firstCat.descriptionHtml,
        banner_url: firstCat.bannerUrl,
        show_products_in_menu: firstCat.showProductsInMenu,
        show_home: firstCat.showHome,
        sort_order: firstCat.sortOrder,
        status: firstCat.status,
        seo_title: firstCat.seo.title,
        seo_description: firstCat.seo.description,
        seo_keywords: firstCat.seo.keywords,
        en_status: firstCat.enStatus,
        en_data: firstCat.enData,
      }),
    ).toEqual(firstCat);

    expect(
      toProduct({
        id: sap!.id,
        legacy_id: sap!.legacyId,
        category_id: sap!.categoryId,
        category_slug: sap!.categorySlug,
        code: sap!.code,
        slug: sap!.slug,
        name: sap!.name,
        short_feature: sap!.shortFeature,
        description_html: sap!.descriptionHtml,
        system_config_html: sap!.systemConfigHtml,
        video_embed_html: sap!.videoEmbedHtml,
        banner_url: sap!.bannerUrl,
        image_url: sap!.imageUrl,
        documents_json: sap!.documents,
        download_file: sap!.downloadFile,
        is_featured_home: sap!.isFeaturedHome,
        sort_order: sap!.sortOrder,
        status: sap!.status,
        seo_title: sap!.seo.title,
        seo_description: sap!.seo.description,
        seo_keywords: sap!.seo.keywords,
        en_status: sap!.enStatus,
        en_data: sap!.enData,
      }),
    ).toEqual(sap);

    const firstFeat = sapFeatures[0];
    expect(
      toProductFeature({
        id: firstFeat.id,
        legacy_id: firstFeat.legacyId,
        product_id: firstFeat.productId,
        slug: firstFeat.slug,
        title: firstFeat.title,
        content_html: firstFeat.contentHtml,
        icon_url: firstFeat.iconUrl,
        sub_tabs_json: firstFeat.subTabs,
        sort_order: firstFeat.sortOrder,
        status: firstFeat.status,
        en_status: firstFeat.enStatus,
        en_data: firstFeat.enData,
      }),
    ).toEqual(firstFeat);

    expect(
      toArticleCategory({
        id: acats[0].id,
        legacy_id: acats[0].legacyId,
        parent_id: acats[0].parentId,
        slug: acats[0].slug,
        name: acats[0].name,
        is_news_root: acats[0].isNewsRoot,
        sort_order: acats[0].sortOrder,
        status: acats[0].status,
        seo_title: acats[0].seo.title,
        seo_description: acats[0].seo.description,
        seo_keywords: acats[0].seo.keywords,
        en_status: acats[0].enStatus,
        en_data: acats[0].enData,
      }),
    ).toEqual(acats[0]);

    expect(
      toArticle({
        id: arts[0].id,
        legacy_id: arts[0].legacyId,
        category_id: arts[0].categoryId,
        category_slug: arts[0].categorySlug,
        slug: arts[0].slug,
        title: arts[0].title,
        sapo: arts[0].sapo,
        content_html: arts[0].contentHtml,
        image_url: arts[0].imageUrl,
        sort_order: arts[0].sortOrder,
        status: arts[0].status,
        published_at: arts[0].publishedAt,
        seo_title: arts[0].seo.title,
        seo_description: arts[0].seo.description,
        seo_keywords: arts[0].seo.keywords,
        en_status: arts[0].enStatus,
        en_data: arts[0].enData,
      }),
    ).toEqual(arts[0]);

    expect(
      toStaticPage({
        id: pages[0].id,
        legacy_id: pages[0].legacyId,
        slug: pages[0].slug,
        title: pages[0].title,
        content_html: pages[0].contentHtml,
        extra_json: pages[0].extraJson,
        status: pages[0].status,
        seo_title: pages[0].seo.title,
        seo_description: pages[0].seo.description,
        seo_keywords: pages[0].seo.keywords,
        en_status: pages[0].enStatus,
        en_data: pages[0].enData,
      }),
    ).toEqual(pages[0]);

    expect(
      toBanner({
        id: banners[0].id,
        legacy_id: banners[0].legacyId,
        group_key: banners[0].groupKey,
        title: banners[0].title,
        description: banners[0].description,
        image_url: banners[0].imageUrl,
        link_url: banners[0].linkUrl,
        sort_order: banners[0].sortOrder,
        status: banners[0].status,
        en_data: banners[0].enData,
      }),
    ).toEqual(banners[0]);

    expect(
      toPartner({
        id: partners[0].id,
        legacy_id: partners[0].legacyId,
        name: partners[0].name,
        logo_url: partners[0].logoUrl,
        website_url: partners[0].websiteUrl,
        sort_order: partners[0].sortOrder,
        status: partners[0].status,
      }),
    ).toEqual(partners[0]);

    expect(
      toSupportContact({
        id: supports[0].id,
        legacy_id: supports[0].legacyId,
        full_name: supports[0].fullName,
        region: supports[0].region,
        phone: supports[0].phone,
        phone_href: supports[0].phoneHref,
        email: supports[0].email,
        zalo: supports[0].zalo,
        sort_order: supports[0].sortOrder,
        status: supports[0].status,
      }),
    ).toEqual(supports[0]);

    expect(toSiteSettings(settings as unknown as Record<string, unknown>)).toEqual(settings);

    expect(
      toLead({
        id: leads[0].id,
        legacy_id: leads[0].legacyId,
        lead_type: leads[0].leadType,
        full_name: leads[0].fullName,
        company: leads[0].company,
        email: leads[0].email,
        phone: leads[0].phone,
        address: leads[0].address,
        subject: leads[0].subject,
        message: leads[0].message,
        source_page: leads[0].sourcePage,
        status: leads[0].status,
        created_at: leads[0].createdAt,
      }),
    ).toEqual(leads[0]);

    expect(
      toRedirectRule({
        id: redirs[0].id,
        source_path: redirs[0].sourcePath,
        destination_path: redirs[0].destinationPath,
        status_code: redirs[0].statusCode,
        is_active: redirs[0].isActive,
      }),
    ).toEqual(redirs[0]);

    expect(prods.length).toBeGreaterThan(200);
  });

  it("executes all 10 db repositories cleanly via DbAdapter", async () => {
    const adapter = createInMemoryAdapter({
      categories: [{ id: "1", slug: "pm-ket-cau", name: "PM Kết cấu", sort_order: 1, status: "published" }],
      products: [
        { id: "10", category_id: "1", category_slug: "pm-ket-cau", slug: "sap2000", name: "SAP2000", sort_order: 1, status: "published" },
        { id: "11", category_id: null, category_slug: "sp-khac", slug: "lumion", name: "Lumion", sort_order: 2, status: "draft" },
      ],
      product_features: [
        { id: "100", product_id: "10", slug: "modeling", title: "Modeling", sort_order: 1, status: "published" },
      ],
      article_categories: [{ id: "1", slug: "tin-tuc", name: "Tin tức", is_news_root: true, sort_order: 1, status: "published" }],
      articles: [{ id: "200", category_id: "1", category_slug: "tin-tuc", slug: "hello", title: "Hello", sort_order: 1, status: "published" }],
      pages: [{ id: "45", slug: "footer", title: "Footer", status: "published" }],
      banners: [{ id: "1", group_key: "hero_slide", title: "Slide 1", sort_order: 1, status: "published" }],
      partners: [{ id: "1", name: "Vingroup", sort_order: 1, status: "published" }],
      supports: [{ id: "1", full_name: "Sale A", region: "north", sort_order: 1, status: "published" }],
      site_settings: [{ key: "general", value_json: { siteName: "CIC", hnOffice: {}, hcmOffice: {} } }],
      leads: [],
      redirects: [{ id: "r1", source_path: "/csi/sap2000.html", destination_path: "/san-pham/csi/sap2000", status_code: 308, is_active: true }],
    });
    setDbAdapterForTest(adapter);

    expect((await dbCategoryRepo.findBySlug("pm-ket-cau"))?.name).toBe("PM Kết cấu");
    expect((await dbProductRepo.findAll()).map((p) => p.categoryId)).toEqual(["1", "0"]);
    expect((await dbProductRepo.findFeaturesByProductId("10")).length).toBe(1);
    expect((await dbArticleRepo.findAllCategories()).length).toBe(1);
    expect((await dbArticleRepo.findBySlug("hello"))?.title).toBe("Hello");
    expect((await dbPageRepo.findBySlug("footer"))?.id).toBe("45");
    expect((await dbBannerRepo.findAll()).length).toBe(1);
    expect((await dbPartnerRepo.findAll())[0]?.name).toBe("Vingroup");
    expect((await dbSupportRepo.findAll())[0]?.region).toBe("north");
    expect((await dbSettingsRepo.get()).siteName).toBe("CIC");

    const createdLead = await dbLeadRepo.create({
      leadType: "trial",
      fullName: "Nguyen Van A",
      company: "CIC Test",
      email: "user@example.com",
      phone: "0900000000",
      address: "Hanoi",
      subject: "Trial SAP2000",
      message: "Request trial",
      sourcePage: "product:sap2000#try",
    });
    expect(createdLead.status).toBe("new");
    expect((await dbLeadRepo.findAll()).length).toBe(1);

    expect((await dbRedirectRepo.findBySourcePath("/CSI/SAP2000.HTML"))?.destinationPath).toBe(
      "/san-pham/csi/sap2000",
    );
  });

  it("enforces rate limiting and safe media storage redirect URLs", () => {
    for (let i = 0; i < 8; i++) {
      expect(checkRateLimit("leads:1.2.3.4", 8, 60_000, 1000).allowed).toBe(true);
    }
    const blocked = checkRateLimit("leads:1.2.3.4", 8, 60_000, 2000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    expect(
      resolveMediaStorageRedirectUrl(
        ["products", "sap 2000.png"],
        "https://demo.supabase.co",
        "consoft-media",
      ),
    ).toEqual({
      ok: true,
      url: "https://demo.supabase.co/storage/v1/object/public/consoft-media/products/sap%202000.png",
    });
    expect(
      resolveMediaStorageRedirectUrl(["..", "secret.env"], "https://demo.supabase.co", "consoft-media"),
    ).toEqual({ ok: false, status: 403 });
    expect(
      resolveMediaStorageRedirectUrl(["shell.php"], "https://demo.supabase.co", "consoft-media"),
    ).toEqual({ ok: false, status: 403 });
  });
});
