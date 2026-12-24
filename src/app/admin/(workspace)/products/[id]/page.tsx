import { notFound } from "next/navigation";
import { requireServerAdminRole } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { listAllCategoriesAdmin } from "@/features/categories/service";
import {
  getProductByIdAdmin,
  listProductFeaturesAdmin,
} from "@/features/products/service";
import { ProductEditorForm } from "@/components/admin/product-editor-form";

export const dynamic = "force-dynamic";

export default async function EditAdminProductPage({
  params,
}: {
  params: { id: string };
}) {
  const auth = await requireServerAdminRole("editor");
  if (!auth.ok) {
    return (
      <AdminAccessDenied
        requiredRole="editor"
        featureLabel="Chỉnh sửa sản phẩm"
      />
    );
  }
  const [product, categories, features] = await Promise.all([
    getProductByIdAdmin(params.id),
    listAllCategoriesAdmin(),
    listProductFeaturesAdmin(params.id),
  ]);
  if (!product) notFound();

  return (
    <ProductEditorForm
      initialProduct={product}
      categories={categories}
      featureCount={features.length}
    />
  );
}
