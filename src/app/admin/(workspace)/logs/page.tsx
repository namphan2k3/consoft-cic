import { getServerAdminSession } from "@/lib/admin-auth";
import { listRecentAuditLogs } from "@/features/audit-logs/service";
import { AuditLogsViewer } from "@/components/admin/audit-logs-viewer";

export const dynamic = "force-dynamic";

export default async function AdminLogsPage() {
  const session = getServerAdminSession();
  if (!session || session.role !== "super_admin") {
    return (
      <div className="border border-line bg-white p-8 text-center">
        <h1 className="text-[18px] font-bold text-brand-navy">Không có quyền truy cập</h1>
        <p className="mt-2 text-[13.5px] text-ink-muted">
          Chỉ tài khoản <strong>Quản trị viên</strong> mới được phép xem lịch sử thao tác hệ thống.
        </p>
      </div>
    );
  }
  const logs = await listRecentAuditLogs(200);
  return <AuditLogsViewer initialLogs={logs} />;
}
