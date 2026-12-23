import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { listRecentAuditLogs } from "@/features/audit-logs/service";

export async function GET(request: Request) {
  const auth = await requireAdminApiAuth(request, "super_admin");
  if (!auth.ok) return auth.response;

  const items = await listRecentAuditLogs(200);
  return NextResponse.json({ ok: true, items });
}
