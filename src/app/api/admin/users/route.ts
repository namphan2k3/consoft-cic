import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { recordAuditLog } from "@/features/audit-logs/service";
import {
  createAdminUserAdmin,
  listPublicAdminUsers,
} from "@/features/admin-users/service";

export async function GET(request: Request) {
  const auth = await requireAdminApiAuth(request, "super_admin");
  if (!auth.ok) return auth.response;

  const items = await listPublicAdminUsers();
  return NextResponse.json({ ok: true, items });
}

export async function POST(request: Request) {
  const auth = await requireAdminApiAuth(request, "super_admin");
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const result = await createAdminUserAdmin(body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "CREATE",
    entity: "admin_users",
    entityId: result.item.id,
    details: { email: result.item.email, role: result.item.role },
  });

  return NextResponse.json({ ok: true, item: result.item }, { status: 201 });
}
