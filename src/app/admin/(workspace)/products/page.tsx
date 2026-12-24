import { requireServerAdminRole } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { listAllCategoriesAdmin } from "@/features/categories/service";
import { listAllProductsAdmin } from "@/features/products/service";
import { ProductsManager } from "@/components/admin/products-manager";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams?: { categoryId?: string };
}) {
  const auth = await requireServerAdminRole("editor");
  if (!auth.ok) {
    return (
      <AdminAccessDenied
        requiredRole="editor"
        featureLabel="Sản phẩm & Tính năng"
      />
    );
  }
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
