import "server-only";
import { compareByPriorityAndRecency } from "@/lib/types";
import { getCategoryRepo, getProductRepo } from "@/lib/repo-factory";
import type { Category, MenuCategoryNode, MenuProductLink } from "./schema";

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
