import { getServerAdminSession } from "@/lib/admin-auth";
import { listPublicAdminUsers } from "@/features/admin-users/service";
import { UsersManager } from "@/components/admin/users-manager";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const session = getServerAdminSession();
  if (!session || session.role !== "super_admin") {
    return (
      <div className="border border-line bg-white p-8 text-center">
        <h1 className="text-[18px] font-bold text-brand-navy">Không có quyền truy cập</h1>
        <p className="mt-2 text-[13.5px] text-ink-muted">
          Chỉ tài khoản <strong>Quản trị viên</strong> mới được phép quản lý nhân sự đăng nhập hệ thống.
        </p>
      </div>
    );
  }
  const users = await listPublicAdminUsers();
  return <UsersManager initialUsers={users} currentUserId={session.sub} />;
}
