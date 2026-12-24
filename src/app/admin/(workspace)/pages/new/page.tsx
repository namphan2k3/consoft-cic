import { requireServerAdminRole } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { PageEditorForm } from "@/components/admin/page-editor-form";

export const dynamic = "force-dynamic";

export default async function NewAdminPageRoute() {
  const auth = await requireServerAdminRole("editor");
  if (!auth.ok) {
    return (
      <AdminAccessDenied
        requiredRole="editor"
        featureLabel="Thêm trang tĩnh"
      />
    );
  }
  return <PageEditorForm />;
}
