import { requireServerAdminRole } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { listAllRedirectsAdmin } from "@/features/redirects/service";
import { RedirectsManager } from "@/components/admin/redirects-manager";

export const dynamic = "force-dynamic";

export default async function AdminSeoPage() {
  const auth = await requireServerAdminRole("editor");
  if (!auth.ok) {
    return (
      <AdminAccessDenied
        requiredRole="editor"
        featureLabel="SEO & Chuyển hướng"
      />
    );
  }
  const redirects = await listAllRedirectsAdmin();
  return <RedirectsManager initialRedirects={redirects} />;
}
