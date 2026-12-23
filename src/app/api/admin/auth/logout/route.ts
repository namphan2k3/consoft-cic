import { NextResponse } from "next/server";
import { clearAdminSessionCookie, requireAdminApiAuth } from "@/lib/admin-auth";
import { recordAuditLog } from "@/features/audit-logs/service";

export async function POST(request: Request) {
  const auth = await requireAdminApiAuth(request, "sales");
  if (auth.ok) {
    await recordAuditLog({
      session: auth.session,
      request,
      action: "LOGOUT",
      entity: "admin_users",
      entityId: auth.session.sub,
    });
  }
  const res = NextResponse.json({ ok: true });
  clearAdminSessionCookie(res);
  return res;
}
