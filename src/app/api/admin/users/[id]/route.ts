import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { recordAuditLog } from "@/features/audit-logs/service";
import {
  deleteAdminUserAdmin,
  getPublicAdminUserById,
  updateAdminUserAdmin,
} from "@/features/admin-users/service";

export async function PATCH(
  request: Request,
  context: { params: { id: string } },
) {
  const auth = await requireAdminApiAuth(request, "super_admin");
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const result = await updateAdminUserAdmin(context.params.id, body, auth.session.sub);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "UPDATE",
    entity: "admin_users",
    entityId: result.item.id,
    details: { email: result.item.email, role: result.item.role, isActive: result.item.isActive },
  });

  return NextResponse.json({ ok: true, item: result.item });
}

export async function DELETE(
  request: Request,
  context: { params: { id: string } },
) {
  const auth = await requireAdminApiAuth(request, "super_admin");
  if (!auth.ok) return auth.response;

  const existing = await getPublicAdminUserById(context.params.id);
  const result = await deleteAdminUserAdmin(context.params.id, auth.session.sub);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "DELETE",
    entity: "admin_users",
    entityId: context.params.id,
    details: existing ? { email: existing.email } : {},
  });

  return NextResponse.json({ ok: true, id: context.params.id });
}
