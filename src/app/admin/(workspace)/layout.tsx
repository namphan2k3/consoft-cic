import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerAdminSession } from "@/lib/admin-auth";
import { countNewLeads } from "@/features/leads/service";
import { AdminWorkspaceShell } from "@/components/admin/admin-workspace-shell";

export const metadata: Metadata = {
  title: "CMS Quản Trị",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  const newLeadsCount = await countNewLeads();

  return (
    <AdminWorkspaceShell
      newLeadsCount={newLeadsCount}
      user={{
        id: session.sub,
        email: session.email,
        fullName: session.fullName,
        role: session.role,
      }}
    >
      {children}
    </AdminWorkspaceShell>
  );
}
