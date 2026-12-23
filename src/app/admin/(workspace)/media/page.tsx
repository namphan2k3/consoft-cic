import { listMediaLibraryAdmin } from "@/features/media/service";
import { MediaLibraryManager } from "@/components/admin/media-library-manager";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const data = await listMediaLibraryAdmin();
  return (
    <MediaLibraryManager
      initialUploaded={data.uploaded}
      initialLegacy={data.legacyFiles}
      storageMode={data.storageMode}
    />
  );
}
