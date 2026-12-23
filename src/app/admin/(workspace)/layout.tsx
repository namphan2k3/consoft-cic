import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerAdminSession } from "@/lib/admin-auth";
import { AdminWorkspaceShell } from "@/components/admin/admin-workspace-shell";

export const metadata: Metadata = {
  title: "CMS Quản Trị",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function AdminWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = getServerAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  return (
    <AdminWorkspaceShell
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
