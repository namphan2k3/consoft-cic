import "server-only";
import { z } from "zod";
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

export interface DependencyLinkItem {
  id: string;
  name: string;
  slug: string;
  href: string;
}

export interface CategoryDependencies {
  children: DependencyLinkItem[];
  products: DependencyLinkItem[];
}

export interface BlockedCategoryDelete {
  id: string;
  name: string;
  error: string;
  dependencies: CategoryDependencies;
}

/**
 * Returns IDs of all published categories whose entire ancestor chain is also published.
 */
export async function getActiveCategoryIdSet(): Promise<Set<string>> {
  const all = await getCategoryRepo().findAll();
  const byId = new Map(all.map((c) => [c.id, c]));
  const active = new Set<string>();

  for (const cat of all) {
    if (cat.status !== "published") continue;
    let cursor: Category | undefined = cat;
    const visited = new Set<string>();
    let ok = true;
    while (cursor) {
      if (visited.has(cursor.id)) {
        ok = false;
        break;
      }
      visited.add(cursor.id);
      if (cursor.status !== "published") {
        ok = false;
        break;
      }
      cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined;
    }
    if (ok) active.add(cat.id);
  }
  return active;
}

export async function getCategoryDependenciesAdmin(
  id: string,
): Promise<CategoryDependencies> {
  const [allCats, allProducts] = await Promise.all([
    getCategoryRepo().findAll(),
    getProductRepo().findAll(),
  ]);
  const children = allCats
    .filter((c) => c.parentId === id)
    .sort((a, b) => a.name.localeCompare(b.name, "vi"))
    .map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      href: `/admin/categories/${c.id}`,
    }));
  const products = allProducts
    .filter((p) => p.categoryId === id)
    .sort((a, b) => a.name.localeCompare(b.name, "vi"))
    .map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      href: `/admin/products/${p.id}`,
    }));
  return { children, products };
}

function formatCategoryBlockMessage(deps: CategoryDependencies): string {
  const parts: string[] = [];
  if (deps.children.length > 0) parts.push(`${deps.children.length} danh mục con`);
  if (deps.products.length > 0) parts.push(`${deps.products.length} sản phẩm`);
  return `Không thể xóa vì danh mục đang liên kết với ${parts.join(" và ")}. Vui lòng gỡ liên kết trước.`;
}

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

  // Sync category_slug onto all directly linked products when category slug changes
  if (patch.slug && patch.slug !== current.slug) {
    const productRepo = getProductRepo();
    const allProducts = await productRepo.findAll();
    const linked = allProducts.filter((p) => p.categoryId === id);
    for (const p of linked) {
      await productRepo.update(p.id, { categorySlug: patch.slug });
    }
  }

  return { ok: true, item: updated };
}

export async function deleteCategoryAdmin(
  id: string,
): Promise<
  | { ok: true }
  | { ok: false; status: 404; error: string }
  | { ok: false; status: 409; error: string; dependencies: CategoryDependencies }
> {
  const repo = getCategoryRepo();
  const existing = await repo.findById(id);
  if (!existing) {
    return { ok: false, status: 404, error: "Không tìm thấy danh mục." };
  }

  const dependencies = await getCategoryDependenciesAdmin(id);
  if (dependencies.children.length > 0 || dependencies.products.length > 0) {
    return {
      ok: false,
      status: 409,
      error: formatCategoryBlockMessage(dependencies),
      dependencies,
    };
  }

  await repo.delete(id);
  return { ok: true };
}

const bulkCategoriesActionSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1, "Vui lòng chọn ít nhất 1 danh mục.").max(100),
  action: z.enum(["publish", "draft", "delete"]),
});

export async function bulkActionCategoriesAdmin(
  rawInput: unknown,
): Promise<
  | { ok: true; affected: number; blocked: BlockedCategoryDelete[] }
  | { ok: false; status: 400; error: string }
  | { ok: false; status: 409; error: string; blocked: BlockedCategoryDelete[] }
> {
  const parsed = bulkCategoriesActionSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu thao tác hàng loạt không hợp lệ.",
    };
  }

  const repo = getCategoryRepo();
  const uniqueIds = Array.from(new Set(parsed.data.ids));
  let affected = 0;
  const blocked: BlockedCategoryDelete[] = [];

  for (const id of uniqueIds) {
    if (parsed.data.action === "delete") {
      const cat = await repo.findById(id);
      if (!cat) continue;
      const res = await deleteCategoryAdmin(id);
      if (res.ok) {
        affected++;
      } else if (res.status === 409) {
        blocked.push({
          id,
          name: cat.name,
          error: res.error,
          dependencies: res.dependencies,
        });
      }
    } else {
      const status = parsed.data.action === "publish" ? "published" : "draft";
      if (await repo.update(id, { status })) affected++;
    }
  }

  if (parsed.data.action === "delete" && affected === 0 && blocked.length > 0) {
    return {
      ok: false,
      status: 409,
      error: blocked[0].error,
      blocked,
    };
  }

  return { ok: true, affected, blocked };
}
