import { listLeads } from "@/features/leads/service";
import { LeadsManager } from "@/components/admin/leads-manager";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const leads = await listLeads();
  return <LeadsManager initialLeads={leads} />;
}
