import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { listPublishedCategories } from "@/features/categories/service";
import { listPublishedProducts } from "@/features/products/service";
import { listNews } from "@/features/articles/service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url;
  const now = new Date();
  const [cats, prods, news] = await Promise.all([
    listPublishedCategories(),
    listPublishedProducts(),
    listNews(1, 500),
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
  }
  for (const a of news.items) {
    entries.push({
      url: `${base}/tin-tuc/${a.slug}`,
      lastModified: now,
      priority: 0.65,
    });
  }

  return entries;
}
