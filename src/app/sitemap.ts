import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { listPublishedCategories } from "@/features/categories/service";
import { listPublishedProducts } from "@/features/products/service";
import { getFooterIntroLinks, listNews } from "@/features/articles/service";
import { listPublishedCustomPages } from "@/features/pages/service";

export const dynamic = "force-dynamic";

function safeLastModified(raw: string | null | undefined, fallback: Date): Date {
  if (!raw) return fallback;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url;
  const now = new Date();
  const [cats, prods, news, introLinks, customPages] = await Promise.all([
    listPublishedCategories(),
    listPublishedProducts(),
    listNews(1, 2000),
    getFooterIntroLinks(),
    listPublishedCustomPages(),
  ]);

  const entries: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, priority: 1.0 },
    { url: `${base}/en`, lastModified: now, priority: 0.9 },
    { url: `${base}/san-pham`, lastModified: now, priority: 0.9 },
    { url: `${base}/tin-tuc`, lastModified: now, priority: 0.8 },
    { url: `${base}/lien-he`, lastModified: now, priority: 0.7 },
    { url: `${base}/en/products`, lastModified: now, priority: 0.8 },
    { url: `${base}/en/news`, lastModified: now, priority: 0.7 },
    { url: `${base}/en/contact`, lastModified: now, priority: 0.6 },
  ];

  for (const c of cats) {
    entries.push({ url: `${base}/san-pham/${c.slug}`, lastModified: now, priority: 0.8 });
    entries.push({ url: `${base}/en/products/${c.slug}`, lastModified: now, priority: 0.7 });
  }
  for (const p of prods) {
    entries.push({
      url: `${base}/san-pham/${p.categorySlug}/${p.slug}`,
      lastModified: now,
      priority: 0.85,
    });
    entries.push({
      url: `${base}/en/products/${p.categorySlug}/${p.slug}`,
      lastModified: now,
      priority: 0.75,
    });
  }
  for (const a of news.items) {
    const mod = safeLastModified(a.publishedAt, now);
    entries.push({
      url: `${base}/tin-tuc/${a.slug}`,
      lastModified: mod,
      priority: 0.65,
    });
    entries.push({
      url: `${base}/en/news/${a.slug}`,
      lastModified: mod,
      priority: 0.55,
    });
  }
  for (const intro of introLinks) {
    const slug = intro.href.replace(/^\/gioi-thieu\//, "");
    entries.push({
      url: `${base}/gioi-thieu/${slug}`,
      lastModified: now,
      priority: 0.65,
    });
    entries.push({
      url: `${base}/en/about/${slug}`,
      lastModified: now,
      priority: 0.55,
    });
  }
  for (const pg of customPages) {
    entries.push({
      url: `${base}/trang/${pg.slug}`,
      lastModified: now,
      priority: 0.6,
    });
    entries.push({
      url: `${base}/en/pages/${pg.slug}`,
      lastModified: now,
      priority: 0.5,
    });
  }

  return entries;
}
