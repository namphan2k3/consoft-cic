import { requireServerAdminRole } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { listAllPagesAdmin } from "@/features/pages/service";
import { PagesManager } from "@/components/admin/pages-manager";

export const dynamic = "force-dynamic";

export default async function AdminPagesRoute() {
  const auth = await requireServerAdminRole("editor");
  if (!auth.ok) {
    return (
      <AdminAccessDenied requiredRole="editor" featureLabel="Trang tĩnh" />
    );
  }
  const pages = await listAllPagesAdmin();
  return <PagesManager initialPages={pages} />;
}
