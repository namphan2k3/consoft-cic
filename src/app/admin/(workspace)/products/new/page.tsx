import { requireServerAdminRole } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { listAllCategoriesAdmin } from "@/features/categories/service";
import { ProductEditorForm } from "@/components/admin/product-editor-form";

export const dynamic = "force-dynamic";

export default async function NewAdminProductPage() {
  const auth = await requireServerAdminRole("editor");
  if (!auth.ok) {
    return (
      <AdminAccessDenied
        requiredRole="editor"
        featureLabel="Thêm sản phẩm mới"
      />
    );
  }
  const categories = await listAllCategoriesAdmin();
  return <ProductEditorForm categories={categories} />;
}
