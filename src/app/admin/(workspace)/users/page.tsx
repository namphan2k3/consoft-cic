import { requireServerAdminRole } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { listPublicAdminUsers } from "@/features/admin-users/service";
import { UsersManager } from "@/components/admin/users-manager";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const auth = await requireServerAdminRole("super_admin");
  if (!auth.ok) {
    return (
      <AdminAccessDenied
        requiredRole="super_admin"
        featureLabel="Tài khoản quản trị"
      />
    );
  }
  const users = await listPublicAdminUsers();
  return <UsersManager initialUsers={users} currentUserId={auth.session.sub} />;
}
