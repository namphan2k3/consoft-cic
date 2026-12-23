import { listAllBannersAdmin } from "@/features/banners/service";
import { BannersManager } from "@/components/admin/banners-manager";

export const dynamic = "force-dynamic";

export default async function AdminBannersPage() {
  const banners = await listAllBannersAdmin();
  return <BannersManager initialBanners={banners} />;
}
