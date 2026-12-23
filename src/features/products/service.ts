import "server-only";
import { z } from "zod";
import { normalizeVietnameseSearch, type Locale } from "@/lib/types";
import { getCategoryRepo, getProductRepo } from "@/lib/repo-factory";
import { normalizeVideoEmbedInput, sanitizeHtml } from "@/lib/sanitize-html";
import { toVietnameseSlug } from "@/lib/slug";
import {
  getActiveCategoryIdSet,
  getDescendantCategoryIds,
} from "@/features/categories/service";
import {
  createProductFeatureInputSchema,
  createProductInputSchema,
  updateProductFeatureInputSchema,
  updateProductInputSchema,
  type Product,
  type ProductFeature,
} from "./schema";

/**
 * Deterministic legacy catalog ordering matching MySQL `ORDER BY position ASC, id ASC`.
 */
function compareCatalogOrder<
  T extends { sortOrder?: number | null; legacyId?: number | null },
>(a: T, b: T): number {
  const orderDiff = (a.sortOrder ?? 9999) - (b.sortOrder ?? 9999);
  if (orderDiff !== 0) return orderDiff;
  return (a.legacyId ?? Number.MAX_SAFE_INTEGER) - (b.legacyId ?? Number.MAX_SAFE_INTEGER);
}

export async function listPublishedProducts(): Promise<Product[]> {
  const [all, activeCatIds] = await Promise.all([
    getProductRepo().findAll(),
    getActiveCategoryIdSet(),
  ]);
  return all
    .filter(
      (p) =>
        p.status === "published" &&
        (!p.categoryId || p.categoryId === "0" || activeCatIds.has(p.categoryId)),
    )
    .sort(compareCatalogOrder);
}

/**
 * Exact 3x2 featured grid on Homepage (`home = 1`, `position ASC, id ASC`, limit 6)
 * matching live `consoft.vn` order (SAP2000, SACS, ETABS, PLAXIS 3D, OpenRail, OpenBridge).
 */
export async function getFeaturedHomeProducts(limit = 6): Promise<Product[]> {
  const all = await listPublishedProducts();
  return all.filter((p) => p.isFeaturedHome).sort(compareCatalogOrder).slice(0, limit);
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
  const [product, activeCatIds] = await Promise.all([
    repo.findBySlug(slug),
    getActiveCategoryIdSet(),
  ]);
  if (!product || product.status !== "published") return null;
  if (product.categoryId && product.categoryId !== "0" && !activeCatIds.has(product.categoryId)) {
    return null;
  }

  const [rawFeatures, all] = await Promise.all([
    repo.findFeaturesByProductId(product.id),
    listPublishedProducts(),
  ]);

  const features = rawFeatures
    .filter((f) => f.status === "published")
    .sort(compareCatalogOrder);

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

function hasProductEnContent(enData?: Product["enData"]): boolean {
  if (!enData) return false;
  return Boolean(
    enData.name.trim() ||
      enData.shortFeature.trim() ||
      enData.descriptionHtml.trim() ||
      enData.systemConfigHtml.trim() ||
      enData.documents.length > 0 ||
      enData.seo.title.trim(),
  );
}

function hasFeatureEnContent(enData?: ProductFeature["enData"]): boolean {
  if (!enData) return false;
  return Boolean(enData.title.trim() || enData.contentHtml.trim());
}

export async function listAllProductsAdmin(): Promise<Product[]> {
  const all = await getProductRepo().findAll();
  return [...all].sort((a, b) => {
    const orderDiff = (a.sortOrder ?? 999) - (b.sortOrder ?? 999);
    if (orderDiff !== 0) return orderDiff;
    return a.name.localeCompare(b.name, "vi");
  });
}

export async function getProductByIdAdmin(id: string): Promise<Product | null> {
  return getProductRepo().findById(id);
}

export async function createProductAdmin(
  rawInput: unknown,
): Promise<{ ok: true; item: Product } | { ok: false; error: string; status: 400 | 409 }> {
  const parsed = createProductInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu sản phẩm không hợp lệ.",
      status: 400,
    };
  }
  const data = parsed.data;
  const slug = toVietnameseSlug(data.slug || data.name);
  if (!slug) {
    return { ok: false, error: "Đường dẫn trang không hợp lệ.", status: 400 };
  }

  const repo = getProductRepo();
  const conflict = await repo.findBySlug(slug);
  if (conflict) {
    return {
      ok: false,
      error: `Đường dẫn "${slug}" đã tồn tại. Vui lòng chọn tên hoặc đường dẫn khác.`,
      status: 409,
    };
  }

  let categorySlug = data.categorySlug || "sp-khac";
  const categoryId = data.categoryId && data.categoryId !== "0" ? data.categoryId : null;
  if (categoryId) {
    const cat = await getCategoryRepo().findById(categoryId);
    if (cat) categorySlug = cat.slug;
  }

  const enData = {
    ...data.enData,
    descriptionHtml: sanitizeHtml(data.enData.descriptionHtml),
    systemConfigHtml: sanitizeHtml(data.enData.systemConfigHtml),
  };

  const created = await repo.create({
    ...data,
    slug,
    categoryId,
    categorySlug,
    descriptionHtml: sanitizeHtml(data.descriptionHtml),
    systemConfigHtml: sanitizeHtml(data.systemConfigHtml),
    videoEmbedHtml: normalizeVideoEmbedInput(data.videoEmbedHtml),
    enData,
    enStatus: hasProductEnContent(enData) ? "legacy_import" : "none",
  });
  return { ok: true, item: created };
}

export async function updateProductAdmin(
  id: string,
  rawPatch: unknown,
): Promise<{ ok: true; item: Product } | { ok: false; error: string; status: 400 | 404 | 409 }> {
  const parsed = updateProductInputSchema.safeParse(rawPatch);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu cập nhật không hợp lệ.",
      status: 400,
    };
  }

  const repo = getProductRepo();
  const current = await repo.findById(id);
  if (!current) {
    return { ok: false, error: "Không tìm thấy sản phẩm.", status: 404 };
  }

  const data = parsed.data;
  const patch: Parameters<typeof repo.update>[1] = {};

  if (data.name !== undefined) patch.name = data.name;
  if (data.code !== undefined) patch.code = data.code;
  if (data.shortFeature !== undefined) patch.shortFeature = data.shortFeature;
  if (data.descriptionHtml !== undefined) patch.descriptionHtml = sanitizeHtml(data.descriptionHtml);
  if (data.systemConfigHtml !== undefined) patch.systemConfigHtml = sanitizeHtml(data.systemConfigHtml);
  if (data.videoEmbedHtml !== undefined) patch.videoEmbedHtml = normalizeVideoEmbedInput(data.videoEmbedHtml);
  if (data.bannerUrl !== undefined) patch.bannerUrl = data.bannerUrl;
  if (data.imageUrl !== undefined) patch.imageUrl = data.imageUrl;
  if (data.documents !== undefined) patch.documents = data.documents;
  if (data.downloadFile !== undefined) patch.downloadFile = data.downloadFile;
  if (data.isFeaturedHome !== undefined) patch.isFeaturedHome = data.isFeaturedHome;
  if (data.sortOrder !== undefined) patch.sortOrder = data.sortOrder;
  if (data.status !== undefined) patch.status = data.status;
  if (data.seo !== undefined) patch.seo = data.seo;

  if (data.slug !== undefined) {
    const cleanSlug = toVietnameseSlug(data.slug || current.name);
    if (!cleanSlug) {
      return { ok: false, error: "Đường dẫn trang không hợp lệ.", status: 400 };
    }
    if (cleanSlug !== current.slug) {
      const conflict = await repo.findBySlug(cleanSlug);
      if (conflict && conflict.id !== id) {
        return {
          ok: false,
          error: `Đường dẫn "${cleanSlug}" đã được dùng bởi sản phẩm khác.`,
          status: 409,
        };
      }
      patch.slug = cleanSlug;
    }
  }

  if (data.categoryId !== undefined) {
    const nextCatId = data.categoryId && data.categoryId !== "0" ? data.categoryId : null;
    patch.categoryId = nextCatId;
    if (nextCatId) {
      const cat = await getCategoryRepo().findById(nextCatId);
      if (cat) patch.categorySlug = cat.slug;
    } else {
      patch.categorySlug = "sp-khac";
    }
  } else if (data.categorySlug !== undefined) {
    patch.categorySlug = data.categorySlug;
  }

  if (data.enData !== undefined) {
    const cleanEn = {
      ...data.enData,
      descriptionHtml: sanitizeHtml(data.enData.descriptionHtml),
      systemConfigHtml: sanitizeHtml(data.enData.systemConfigHtml),
    };
    patch.enData = cleanEn;
    patch.enStatus = hasProductEnContent(cleanEn) ? "legacy_import" : "none";
  }

  const updated = await repo.update(id, patch);
  if (!updated) {
    return { ok: false, error: "Không tìm thấy sản phẩm.", status: 404 };
  }
  return { ok: true, item: updated };
}

export async function deleteProductAdmin(id: string): Promise<boolean> {
  return getProductRepo().delete(id);
}

export async function listProductFeaturesAdmin(productId: string): Promise<ProductFeature[]> {
  const rows = await getProductRepo().findFeaturesByProductId(productId);
  return [...rows].sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
}

export async function createProductFeatureAdmin(
  productId: string,
  rawInput: unknown,
): Promise<{ ok: true; item: ProductFeature } | { ok: false; error: string; status: 400 | 404 }> {
  const parsed = createProductFeatureInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu tính năng không hợp lệ.",
      status: 400,
    };
  }
  const repo = getProductRepo();
  const product = await repo.findById(productId);
  if (!product) {
    return { ok: false, error: "Không tìm thấy sản phẩm.", status: 404 };
  }

  const data = parsed.data;
  const slug = toVietnameseSlug(data.slug || data.title) || `tinh-nang-${Date.now()}`;
  const enData = {
    ...data.enData,
    contentHtml: sanitizeHtml(data.enData.contentHtml),
  };

  const created = await repo.createFeature(productId, {
    ...data,
    slug,
    contentHtml: sanitizeHtml(data.contentHtml),
    enData,
    enStatus: hasFeatureEnContent(enData) ? "legacy_import" : "none",
  });
  return { ok: true, item: created };
}

export async function updateProductFeatureAdmin(
  productId: string,
  featureId: string,
  rawPatch: unknown,
): Promise<{ ok: true; item: ProductFeature } | { ok: false; error: string; status: 400 | 404 }> {
  const parsed = updateProductFeatureInputSchema.safeParse(rawPatch);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu cập nhật không hợp lệ.",
      status: 400,
    };
  }
  const repo = getProductRepo();
  const current = await repo.findFeatureById(featureId);
  if (!current || current.productId !== productId) {
    return { ok: false, error: "Không tìm thấy mục tính năng.", status: 404 };
  }

  const data = parsed.data;
  const patch: Parameters<typeof repo.updateFeature>[1] = {};
  if (data.title !== undefined) patch.title = data.title;
  if (data.slug !== undefined) patch.slug = toVietnameseSlug(data.slug || current.title) || current.slug;
  if (data.contentHtml !== undefined) patch.contentHtml = sanitizeHtml(data.contentHtml);
  if (data.iconUrl !== undefined) patch.iconUrl = data.iconUrl;
  if (data.subTabs !== undefined) patch.subTabs = data.subTabs;
  if (data.sortOrder !== undefined) patch.sortOrder = data.sortOrder;
  if (data.status !== undefined) patch.status = data.status;
  if (data.enData !== undefined) {
    const cleanEn = {
      ...data.enData,
      contentHtml: sanitizeHtml(data.enData.contentHtml),
    };
    patch.enData = cleanEn;
    patch.enStatus = hasFeatureEnContent(cleanEn) ? "legacy_import" : "none";
  }

  const updated = await repo.updateFeature(featureId, patch);
  if (!updated) {
    return { ok: false, error: "Không tìm thấy mục tính năng.", status: 404 };
  }
  return { ok: true, item: updated };
}

export async function deleteProductFeatureAdmin(
  productId: string,
  featureId: string,
): Promise<boolean> {
  const repo = getProductRepo();
  const current = await repo.findFeatureById(featureId);
  if (!current || current.productId !== productId) return false;
  return repo.deleteFeature(featureId);
}

const bulkProductsActionSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1, "Vui lòng chọn ít nhất 1 sản phẩm.").max(100),
  action: z.enum(["publish", "draft", "delete", "unlink_category"]),
});

export async function bulkActionProductsAdmin(
  rawInput: unknown,
): Promise<{ ok: true; affected: number } | { ok: false; error: string; status: 400 }> {
  const parsed = bulkProductsActionSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu thao tác hàng loạt không hợp lệ.",
      status: 400,
    };
  }
  const repo = getProductRepo();
  const uniqueIds = Array.from(new Set(parsed.data.ids));
  let affected = 0;
  for (const id of uniqueIds) {
    if (parsed.data.action === "delete") {
      if (await repo.delete(id)) affected++;
    } else if (parsed.data.action === "unlink_category") {
      if (await repo.update(id, { categoryId: null, categorySlug: "sp-khac" })) affected++;
    } else {
      const nextStatus = parsed.data.action === "publish" ? "published" : "draft";
      if (await repo.update(id, { status: nextStatus })) affected++;
    }
  }
  return { ok: true, affected };
}
