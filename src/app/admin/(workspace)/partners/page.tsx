import { listAllPartnersAdmin } from "@/features/partners/service";
import { PartnersManager } from "@/components/admin/partners-manager";

export const dynamic = "force-dynamic";

export default async function AdminPartnersPage() {
  const partners = await listAllPartnersAdmin();
  return <PartnersManager initialPartners={partners} />;
}
