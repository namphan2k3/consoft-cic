import { listAllCategoriesAdmin } from "@/features/categories/service";
import { ProductEditorForm } from "@/components/admin/product-editor-form";

export const dynamic = "force-dynamic";

export default async function NewAdminProductPage() {
  const categories = await listAllCategoriesAdmin();
  return <ProductEditorForm categories={categories} />;
}
