import "server-only";
import { compareByPriorityAndRecency } from "@/lib/types";
import { getCategoryRepo, getProductRepo } from "@/lib/repo-factory";
import { sanitizeHtml } from "@/lib/sanitize-html";
import { toVietnameseSlug } from "@/lib/slug";
import {
  createCategoryInputSchema,
  updateCategoryInputSchema,
  type Category,
  type MenuCategoryNode,
  type MenuProductLink,
} from "./schema";

export async function listPublishedCategories(): Promise<Category[]> {
  const all = await getCategoryRepo().findAll();
  return all
    .filter((c) => c.status === "published")
    .sort(compareByPriorityAndRecency);
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const cat = await getCategoryRepo().findBySlug(slug);
  if (!cat || cat.status !== "published") return null;
  return cat;
}

export async function getDescendantCategoryIds(rootId: string): Promise<string[]> {
  const all = await listPublishedCategories();
  const result: string[] = [rootId];
  const queue: string[] = [rootId];
  while (queue.length > 0) {
    const cur = queue.shift() as string;
    for (const c of all) {
      if (c.parentId === cur && !result.includes(c.id)) {
        result.push(c.id);
        queue.push(c.id);
      }
    }
  }
  return result;
}

export async function getRootCategories(): Promise<Category[]> {
  const all = await listPublishedCategories();
  return all.filter((c) => c.parentId === null);
}

/**
 * Build the exact 3-level header dropdown tree matching live `consoft.vn`
 * (`product_categories` root -> subcategories -> products when `showProductsInMenu`).
 */
export async function getMenuTree(): Promise<MenuCategoryNode[]> {
  const [cats, allProducts] = await Promise.all([
    listPublishedCategories(),
    getProductRepo().findAll(),
  ]);
  const publishedProducts = allProducts
    .filter((p) => p.status === "published")
    .sort(compareByPriorityAndRecency);

  const productsByCat = new Map<string, MenuProductLink[]>();
  for (const p of publishedProducts) {
    const arr = productsByCat.get(p.categoryId) ?? [];
    arr.push({
      id: p.id,
      slug: p.slug,
      categorySlug: p.categorySlug,
      name: p.name,
      nameEn: p.enData.name || p.name,
    });
    productsByCat.set(p.categoryId, arr);
  }

  const childrenByParent = new Map<string, Category[]>();
  for (const c of cats) {
    if (!c.parentId) continue;
    const arr = childrenByParent.get(c.parentId) ?? [];
    arr.push(c);
    childrenByParent.set(c.parentId, arr);
  }

  const buildNode = (c: Category, depth: number): MenuCategoryNode => {
    const childCats = depth < 2 ? childrenByParent.get(c.id) ?? [] : [];
    const directProducts =
      depth === 0 || c.showProductsInMenu ? productsByCat.get(c.id) ?? [] : [];
    return {
      id: c.id,
      slug: c.slug,
      name: c.name,
      nameEn: c.enData.name || c.name,
      showProductsInMenu: c.showProductsInMenu,
      children: childCats.map((sub) => buildNode(sub, depth + 1)),
      products: directProducts,
    };
  };

  return cats.filter((c) => c.parentId === null).map((root) => buildNode(root, 0));
}

function hasCategoryEnContent(enData?: Category["enData"]): boolean {
  if (!enData) return false;
  return Boolean(
    enData.name.trim() ||
      enData.summary.trim() ||
      enData.descriptionHtml.trim() ||
      enData.seo.title.trim(),
  );
}

export async function listAllCategoriesAdmin(): Promise<Category[]> {
  const all = await getCategoryRepo().findAll();
  return [...all].sort((a, b) => {
    const orderDiff = (a.sortOrder ?? 999) - (b.sortOrder ?? 999);
    if (orderDiff !== 0) return orderDiff;
    return a.name.localeCompare(b.name, "vi");
  });
}

export async function getCategoryByIdAdmin(id: string): Promise<Category | null> {
  return getCategoryRepo().findById(id);
}

export async function createCategoryAdmin(
  rawInput: unknown,
): Promise<{ ok: true; item: Category } | { ok: false; error: string; status: 400 | 409 }> {
  const parsed = createCategoryInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu danh mục không hợp lệ.",
      status: 400,
    };
  }
  const data = parsed.data;
  const slug = toVietnameseSlug(data.slug || data.name);
  if (!slug) {
    return { ok: false, error: "Đường dẫn trang không hợp lệ.", status: 400 };
  }

  const repo = getCategoryRepo();
  const existing = await repo.findBySlug(slug);
  if (existing) {
    return {
      ok: false,
      error: `Đường dẫn "${slug}" đã tồn tại. Vui lòng chọn tên hoặc đường dẫn khác.`,
      status: 409,
    };
  }

  const enData = {
    ...data.enData,
    descriptionHtml: sanitizeHtml(data.enData.descriptionHtml),
  };

  const created = await repo.create({
    ...data,
    slug,
    parentId: data.parentId || null,
    descriptionHtml: sanitizeHtml(data.descriptionHtml),
    enData,
    enStatus: hasCategoryEnContent(enData) ? "legacy_import" : "none",
  });
  return { ok: true, item: created };
}

export async function updateCategoryAdmin(
  id: string,
  rawPatch: unknown,
): Promise<{ ok: true; item: Category } | { ok: false; error: string; status: 400 | 404 | 409 }> {
  const parsed = updateCategoryInputSchema.safeParse(rawPatch);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu cập nhật không hợp lệ.",
      status: 400,
    };
  }

  const repo = getCategoryRepo();
  const current = await repo.findById(id);
  if (!current) {
    return { ok: false, error: "Không tìm thấy danh mục.", status: 404 };
  }

  const patch: Parameters<typeof repo.update>[1] = {};
  const data = parsed.data;

  if (data.name !== undefined) patch.name = data.name;
  if (data.summary !== undefined) patch.summary = data.summary;
  if (data.descriptionHtml !== undefined) patch.descriptionHtml = sanitizeHtml(data.descriptionHtml);
  if (data.bannerUrl !== undefined) patch.bannerUrl = data.bannerUrl;
  if (data.showProductsInMenu !== undefined) patch.showProductsInMenu = data.showProductsInMenu;
  if (data.showHome !== undefined) patch.showHome = data.showHome;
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
          error: `Đường dẫn "${cleanSlug}" đã được sử dụng bởi danh mục khác.`,
          status: 409,
        };
      }
      patch.slug = cleanSlug;
    }
  }

  if (data.parentId !== undefined) {
    const nextParentId = data.parentId || null;
    if (nextParentId === id) {
      return { ok: false, error: "Danh mục không thể là danh mục cha của chính nó.", status: 400 };
    }
    if (nextParentId) {
      const allCats = await repo.findAll();
      let cursor: string | null = nextParentId;
      const visited = new Set<string>([id]);
      while (cursor) {
        if (visited.has(cursor)) {
          return {
            ok: false,
            error: "Không thể chọn danh mục con làm danh mục cha.",
            status: 400,
          };
        }
        visited.add(cursor);
        const node = allCats.find((c) => c.id === cursor);
        cursor = node?.parentId ?? null;
      }
    }
    patch.parentId = nextParentId;
  }

  if (data.enData !== undefined) {
    const cleanEn = {
      ...data.enData,
      descriptionHtml: sanitizeHtml(data.enData.descriptionHtml),
    };
    patch.enData = cleanEn;
    patch.enStatus = hasCategoryEnContent(cleanEn) ? "legacy_import" : "none";
  }

  const updated = await repo.update(id, patch);
  if (!updated) {
    return { ok: false, error: "Không tìm thấy danh mục.", status: 404 };
  }
  return { ok: true, item: updated };
}

export async function deleteCategoryAdmin(id: string): Promise<boolean> {
  return getCategoryRepo().delete(id);
}
