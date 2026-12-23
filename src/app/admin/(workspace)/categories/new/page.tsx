import { listAllCategoriesAdmin } from "@/features/categories/service";
import { CategoryEditorForm } from "@/components/admin/category-editor-form";

export const dynamic = "force-dynamic";

export default async function NewAdminCategoryPage() {
  const categories = await listAllCategoriesAdmin();
  return <CategoryEditorForm allCategories={categories} />;
}
