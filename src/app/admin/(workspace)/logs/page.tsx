import { requireServerAdminRole } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { listRecentAuditLogs } from "@/features/audit-logs/service";
import { AuditLogsViewer } from "@/components/admin/audit-logs-viewer";

export const dynamic = "force-dynamic";

export default async function AdminLogsPage() {
  const auth = await requireServerAdminRole("super_admin");
  if (!auth.ok) {
    return (
      <AdminAccessDenied
        requiredRole="super_admin"
        featureLabel="Lịch sử thao tác"
      />
    );
  }
  const logs = await listRecentAuditLogs(200);
  return <AuditLogsViewer initialLogs={logs} />;
}
