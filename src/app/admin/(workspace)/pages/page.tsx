import { listAllPagesAdmin } from "@/features/pages/service";
import { PagesManager } from "@/components/admin/pages-manager";

export const dynamic = "force-dynamic";

export default async function AdminPagesRoute() {
  const pages = await listAllPagesAdmin();
  return <PagesManager initialPages={pages} />;
}
