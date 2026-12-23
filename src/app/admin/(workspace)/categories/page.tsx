import { listAllCategoriesAdmin } from "@/features/categories/service";
import { listAllProductsAdmin } from "@/features/products/service";
import { CategoriesManager } from "@/components/admin/categories-manager";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams?: { parentId?: string };
}) {
  const [categories, products] = await Promise.all([
    listAllCategoriesAdmin(),
    listAllProductsAdmin(),
  ]);
  const productCounts: Record<string, number> = {};
  for (const p of products) {
    if (!p.categoryId || p.categoryId === "0") continue;
    productCounts[p.categoryId] = (productCounts[p.categoryId] ?? 0) + 1;
  }
  return (
    <CategoriesManager
      initialCategories={categories}
      productCountsByCategoryId={productCounts}
      initialParentFilter={searchParams?.parentId ?? "all"}
    />
  );
}
