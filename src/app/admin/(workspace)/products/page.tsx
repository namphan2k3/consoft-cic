import { listAllCategoriesAdmin } from "@/features/categories/service";
import { listAllProductsAdmin } from "@/features/products/service";
import { ProductsManager } from "@/components/admin/products-manager";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams?: { categoryId?: string };
}) {
  const [products, categories] = await Promise.all([
    listAllProductsAdmin(),
    listAllCategoriesAdmin(),
  ]);
  return (
    <ProductsManager
      initialProducts={products}
      categories={categories}
      initialCategoryFilter={searchParams?.categoryId ?? "all"}
    />
  );
}
