import { listAllRedirectsAdmin } from "@/features/redirects/service";
import { RedirectsManager } from "@/components/admin/redirects-manager";

export const dynamic = "force-dynamic";

export default async function AdminSeoPage() {
  const redirects = await listAllRedirectsAdmin();
  return <RedirectsManager initialRedirects={redirects} />;
}
