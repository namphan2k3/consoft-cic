import type { Category } from "@/features/categories/schema";
import type { CategoryTreeRow } from "./category-table-columns";
import type { DependencyGroupView } from "./admin-dependency-modal";

export interface CategoryDependencyState {
  target: Category;
  children: Array<{ id: string; name: string; slug: string; href: string }>;
  products: Array<{ id: string; name: string; slug: string; href: string }>;
}

export function buildCategoryFlatTree(
  items: Category[],
  productCounts: Record<string, number>,
): CategoryTreeRow[] {
  const byId = new Map(items.map((c) => [c.id, c]));
  const childrenMap = new Map<string, Category[]>();
  const roots: Category[] = [];

  for (const c of items) {
    if (c.parentId && byId.has(c.parentId)) {
      const list = childrenMap.get(c.parentId) ?? [];
      list.push(c);
      childrenMap.set(c.parentId, list);
    } else {
      roots.push(c);
    }
  }
  const sortCats = (arr: Category[]) =>
    [...arr].sort((a, b) => {
      const diff = (a.sortOrder ?? 999) - (b.sortOrder ?? 999);
      return diff !== 0 ? diff : a.name.localeCompare(b.name, "vi");
    });

  const out: CategoryTreeRow[] = [];
  const visit = (node: Category, depth: number) => {
    const subs = childrenMap.get(node.id) ?? [];
    out.push({
      ...node,
      depth,
      parentName: node.parentId ? byId.get(node.parentId)?.name ?? "" : "",
      childCount: subs.length,
      productCount: productCounts[node.id] ?? 0,
    });
    for (const child of sortCats(subs)) {
      visit(child, Math.min(depth + 1, 4));
    }
  };
  for (const root of sortCats(roots)) visit(root, 0);
  return out;
}

export function buildCategoryDepGroups(params: {
  depState: CategoryDependencyState;
  setDepBusyId: (id: string | null) => void;
  onUnlinkedChild: (childId: string, name: string) => void;
  onUnlinkedProduct: (productId: string, name: string, categoryId: string) => void;
  onError: (msg: string) => void;
}): DependencyGroupView[] {
  const { depState, setDepBusyId, onUnlinkedChild, onUnlinkedProduct, onError } = params;
  return [
    {
      key: "children",
      title: "Danh mục con đang liên kết",
      items: depState.children,
      unlinkLabel: "Gỡ khỏi nhóm cha",
      viewListHref: `/admin/categories?parentId=${depState.target.id}`,
      viewListLabel: "Mở danh sách mục con →",
      onUnlink: async (item) => {
        setDepBusyId(`children:${item.id}`);
        try {
          const res = await fetch(`/api/admin/categories/${item.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ parentId: null }),
          });
          if (!res.ok) throw new Error("Không thể gỡ khỏi nhóm cha.");
          onUnlinkedChild(item.id, item.name);
        } catch (err) {
          onError(err instanceof Error ? err.message : "Lỗi gỡ liên kết.");
        } finally {
          setDepBusyId(null);
        }
      },
    },
    {
      key: "products",
      title: "Sản phẩm đang liên kết",
      items: depState.products,
      unlinkLabel: "Gỡ khỏi danh mục",
      viewListHref: `/admin/products?categoryId=${depState.target.id}`,
      viewListLabel: "Mở danh sách sản phẩm →",
      onUnlink: async (item) => {
        setDepBusyId(`products:${item.id}`);
        try {
          const res = await fetch(`/api/admin/products/${item.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ categoryId: null }),
          });
          if (!res.ok) throw new Error("Không thể gỡ sản phẩm khỏi danh mục.");
          onUnlinkedProduct(item.id, item.name, depState.target.id);
        } catch (err) {
          onError(err instanceof Error ? err.message : "Lỗi gỡ liên kết.");
        } finally {
          setDepBusyId(null);
        }
      },
    },
  ];
}
