import { notFound } from "next/navigation";
import { requireServerAdminRole } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { getPageByIdAdmin } from "@/features/pages/service";
import { PageEditorForm } from "@/components/admin/page-editor-form";

export const dynamic = "force-dynamic";

export default async function EditAdminPageRoute({
  params,
}: {
  params: { id: string };
}) {
  const auth = await requireServerAdminRole("editor");
  if (!auth.ok) {
    return (
      <AdminAccessDenied
        requiredRole="editor"
        featureLabel="Chỉnh sửa trang tĩnh"
      />
    );
  }
  const page = await getPageByIdAdmin(params.id);
  if (!page) notFound();
  return <PageEditorForm initialPage={page} />;
}
