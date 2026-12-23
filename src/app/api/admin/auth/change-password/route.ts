import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { recordAuditLog } from "@/features/audit-logs/service";
import { changeOwnAdminPassword } from "@/features/admin-users/service";

export async function POST(request: Request) {
  const auth = await requireAdminApiAuth(request, "sales");
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Dữ liệu gửi lên không hợp lệ." }, { status: 400 });
  }

  const result = await changeOwnAdminPassword(auth.session.sub, body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "UPDATE",
    entity: "admin_users",
    entityId: auth.session.sub,
    details: { summary: "Đổi mật khẩu cá nhân" },
  });

  return NextResponse.json({ ok: true });
}
