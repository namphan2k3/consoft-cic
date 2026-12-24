import { requireServerAdminRole } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { listMediaLibraryAdmin } from "@/features/media/service";
import { MediaLibraryManager } from "@/components/admin/media-library-manager";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const auth = await requireServerAdminRole("editor");
  if (!auth.ok) {
    return (
      <AdminAccessDenied requiredRole="editor" featureLabel="Thư viện ảnh" />
    );
  }
  const data = await listMediaLibraryAdmin();
  return (
    <MediaLibraryManager
      initialUploaded={data.uploaded}
      initialLegacy={data.legacyFiles}
      storageMode={data.storageMode}
    />
  );
}
