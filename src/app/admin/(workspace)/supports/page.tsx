import { listAllSupportsAdmin } from "@/features/supports/service";
import { SupportsManager } from "@/components/admin/supports-manager";

export const dynamic = "force-dynamic";

export default async function AdminSupportsPage() {
  const supports = await listAllSupportsAdmin();
  return <SupportsManager initialSupports={supports} />;
}
