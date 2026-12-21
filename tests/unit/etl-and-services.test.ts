import { describe, it, expect } from "vitest";
import { sanitizeHtml, sanitizeVideoEmbed } from "@/lib/sanitize-html";
import { getMenuTree, getRootCategories } from "@/features/categories/service";
import {
  getFeaturedHomeProducts,
  getProductDetailWithFeatures,
  searchProducts,
} from "@/features/products/service";
import { getFooterIntroLinks, listNews } from "@/features/articles/service";
import { getHeroSlides, getInnerBanner } from "@/features/banners/service";
import { listActivePartners } from "@/features/partners/service";
import { getSupportsByRegion } from "@/features/supports/service";
import { getSiteSettings } from "@/features/settings/service";
import { submitLead } from "@/features/leads/service";
import { getStaticPageBySlug } from "@/features/pages/service";

describe("Phase 2A: ETL Datasets, Sanitizer & 3-Layer Feature Services", () => {
  it("loads the 6 live root categories and excludes draft test categories (test, abc)", async () => {
    const roots = await getRootCategories();
    expect(roots.map((r) => r.slug)).toEqual([
      "pm-ket-cau",
      "bentley",
      "cad-cam",
      "bim-tools",
      "solutions",
      "sp-khac",
    ]);

    const tree = await getMenuTree();
    expect(tree.length).toBe(6);
    const allSlugs = new Set<string>();
    const walk = (nodes: typeof tree) => {
      for (const n of nodes) {
        allSlugs.add(n.slug.toLowerCase());
        walk(n.children);
      }
    };
    walk(tree);
    expect(allSlugs.has("test")).toBe(false);
    expect(allSlugs.has("abc")).toBe(false);
  });

  it("loads the exact 6 featured homepage products (3x2 grid)", async () => {
    const featured = await getFeaturedHomeProducts(6);
    expect(featured.length).toBe(6);
    expect(featured.map((p) => p.slug)).toEqual([
      "sap2000",
      "sacs",
      "etabs",
      "plaxis-3d",
      "openrail-designer",
      "openbridge-designer-1",
    ]);
  });

  it("loads SAP2000 detail with 12 published features, sub-tabs, documents, and clean SEO title", async () => {
    const detail = await getProductDetailWithFeatures("sap2000");
    expect(detail).not.toBeNull();
    expect(detail!.product.seo.title.startsWith("`")).toBe(false);
    expect(detail!.features.length).toBe(12);
    expect(detail!.product.documents.length).toBeGreaterThanOrEqual(1);
    expect(detail!.product.systemConfigHtml.length).toBeGreaterThan(0);
    const totalSubTabs = detail!.features.reduce(
      (sum, f) => sum + f.subTabs.length,
      0,
    );
    expect(totalSubTabs).toBeGreaterThanOrEqual(1);
  });

  it("supports accent-insensitive Vietnamese search on products", async () => {
    const results = await searchProducts("dia ky thuat", "vi");
    expect(results.length).toBeGreaterThan(0);
    expect(results.some((p) => p.slug.includes("plaxis"))).toBe(true);
  });

  it("loads news pagination and exact 5 footer intro links", async () => {
    const news = await listNews(1, 12);
    expect(news.total).toBeGreaterThan(100);
    expect(news.items.length).toBe(12);
    const introLinks = await getFooterIntroLinks();
    expect(introLinks.length).toBe(5);
  });

  it("loads 8 hero slides, inner banner, partners marquee, and north/south supports", async () => {
    const slides = await getHeroSlides();
    expect(slides.length).toBe(8);
    expect(await getInnerBanner()).not.toBeNull();

    const partners = await listActivePartners();
    expect(partners.length).toBeGreaterThan(20);

    const supports = await getSupportsByRegion();
    expect(supports.north.length).toBeGreaterThan(0);
    expect(supports.south.length).toBeGreaterThan(0);
  });

  it("loads clean site settings and strips PureChat scripts from footer static page", async () => {
    const settings = await getSiteSettings();
    expect(settings.hnOffice.address).toContain("VG Building");
    expect(settings.hcmOffice.address).toContain("36 Nguyễn Huy Lượng");
    expect(JSON.stringify(settings)).not.toContain("email_acount");

    const footerPage = await getStaticPageBySlug("footer");
    expect(footerPage).not.toBeNull();
    expect(footerPage!.extraJson.hnHtml).not.toMatch(/<script/i);
    expect(footerPage!.extraJson.hnHtmlEn).not.toMatch(/<script/i);
  });

  it("sanitizes unsafe scripts, event handlers, and non-YouTube iframes", () => {
    const dirty =
      '<p onclick="alert(1)">Hello</p><script>alert(2)</script><a href="javascript:evil()">Bad</a><iframe src="https://evil.example/x"></iframe><iframe src="https://www.youtube.com/embed/abc123"></iframe>';
    const clean = sanitizeHtml(dirty);
    expect(clean).not.toMatch(/<script/i);
    expect(clean).not.toMatch(/onclick/i);
    expect(clean).not.toMatch(/javascript:/i);
    expect(clean).not.toContain("evil.example");
    expect(clean).toContain("youtube.com/embed/abc123");

    const videoOnly = sanitizeVideoEmbed(dirty);
    expect(videoOnly).toContain("youtube.com/embed/abc123");
    expect(videoOnly).not.toContain("Hello");
  });

  it("validates leads and blocks honeypot spam submissions", async () => {
    const bad = await submitLead({
      leadType: "trial",
      fullName: "A",
      email: "invalid-email",
    });
    expect(bad.ok).toBe(false);

    const bot = await submitLead({
      leadType: "pricing",
      fullName: "Bot User",
      email: "bot@example.com",
      website: "http://spam.example",
    });
    expect(bot.ok).toBe(false);

    const ok = await submitLead({
      leadType: "pricing",
      fullName: "Nguyen Van A",
      company: "CIC Test",
      email: "nguyenvana@example.com",
      phone: "0901234567",
      subject: "Báo giá SAP2000",
      message: "Cần tư vấn bản quyền",
    });
    expect(ok.ok).toBe(true);
  });
});
