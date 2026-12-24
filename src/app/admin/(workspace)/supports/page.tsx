import { requireServerAdminRole } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { listAllSupportsAdmin } from "@/features/supports/service";
import { SupportsManager } from "@/components/admin/supports-manager";

export const dynamic = "force-dynamic";

export default async function AdminSupportsPage() {
  const auth = await requireServerAdminRole("editor");
  if (!auth.ok) {
    return (
      <AdminAccessDenied
        requiredRole="editor"
        featureLabel="Nhân viên hỗ trợ"
      />
    );
  }
  const supports = await listAllSupportsAdmin();
  return <SupportsManager initialSupports={supports} />;
}
