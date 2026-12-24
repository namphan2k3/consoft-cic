import { requireServerAdminRole } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { listAllPartnersAdmin } from "@/features/partners/service";
import { PartnersManager } from "@/components/admin/partners-manager";

export const dynamic = "force-dynamic";

export default async function AdminPartnersPage() {
  const auth = await requireServerAdminRole("editor");
  if (!auth.ok) {
    return (
      <AdminAccessDenied
        requiredRole="editor"
        featureLabel="Khách hàng & Đối tác"
      />
    );
  }
  const partners = await listAllPartnersAdmin();
  return <PartnersManager initialPartners={partners} />;
}
