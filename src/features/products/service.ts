import "server-only";
import {
  compareByPriorityAndRecency,
  normalizeVietnameseSearch,
  type Locale,
} from "@/lib/types";
import { getProductRepo } from "@/lib/repo-factory";
import { getDescendantCategoryIds } from "@/features/categories/service";
import type { Product, ProductFeature } from "./schema";

export async function listPublishedProducts(): Promise<Product[]> {
  const all = await getProductRepo().findAll();
  return all
    .filter((p) => p.status === "published")
    .sort(compareByPriorityAndRecency);
}

/**
 * Exact 3x2 featured grid on Homepage (`home = 1`, `position ASC, id ASC`, limit 6)
 * matching live `consoft.vn` order (SAP2000, SACS, ETABS, PLAXIS 3D, OpenRail, OpenBridge).
 */
export async function getFeaturedHomeProducts(limit = 6): Promise<Product[]> {
  const all = await listPublishedProducts();
  return all
    .filter((p) => p.isFeaturedHome)
    .sort((a, b) => {
      const orderDiff = (a.sortOrder ?? 9999) - (b.sortOrder ?? 9999);
      if (orderDiff !== 0) return orderDiff;
      return (a.legacyId ?? 999999) - (b.legacyId ?? 999999);
    })
    .slice(0, limit);
}

export async function listProductsByCategoryId(
  categoryId: string,
): Promise<Product[]> {
  const [allowedIds, all] = await Promise.all([
    getDescendantCategoryIds(categoryId),
    listPublishedProducts(),
  ]);
  const allowedSet = new Set(allowedIds);
  return all.filter((p) => allowedSet.has(p.categoryId));
}

export async function getProductDetailWithFeatures(slug: string): Promise<{
  product: Product;
  features: ProductFeature[];
  related: Product[];
} | null> {
  const repo = getProductRepo();
  const product = await repo.findBySlug(slug);
  if (!product || product.status !== "published") return null;

  const [rawFeatures, all] = await Promise.all([
    repo.findFeaturesByProductId(product.id),
    listPublishedProducts(),
  ]);

  const features = rawFeatures
    .filter((f) => f.status === "published")
    .sort(compareByPriorityAndRecency);

  const related = all
    .filter((p) => p.id !== product.id && p.categoryId === product.categoryId)
    .slice(0, 6);

  return { product, features, related };
}

export async function searchProducts(
  query: string,
  locale: Locale = "vi",
): Promise<Product[]> {
  const needle = normalizeVietnameseSearch(query);
  if (!needle) return [];
  const all = await listPublishedProducts();
  return all.filter((p) => {
    const name = locale === "en" && p.enData.name ? p.enData.name : p.name;
    const desc =
      locale === "en" && p.enData.shortFeature
        ? p.enData.shortFeature
        : p.shortFeature;
    const hay = normalizeVietnameseSearch(
      `${name} ${p.name} ${desc} ${p.shortFeature} ${p.code} ${p.seo.title} ${p.seo.keywords} ${p.seo.description}`,
    );
    return hay.includes(needle);
  });
}
