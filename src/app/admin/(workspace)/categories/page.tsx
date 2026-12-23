import { listAllCategoriesAdmin } from "@/features/categories/service";
import { CategoriesManager } from "@/components/admin/categories-manager";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await listAllCategoriesAdmin();
  return <CategoriesManager initialCategories={categories} />;
}
