import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { recordAuditLog } from "@/features/audit-logs/service";
import { listLeads, submitLead } from "@/features/leads/service";

export async function GET(request: Request) {
  const auth = await requireAdminApiAuth(request, "sales");
  if (!auth.ok) return auth.response;

  const items = await listLeads();
  return NextResponse.json({ ok: true, items, total: items.length });
}

export async function POST(request: Request) {
  const auth = await requireAdminApiAuth(request, "sales");
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "JSON không hợp lệ." }, { status: 400 });
  }

  const result = await submitLead(body);
  if (!result.ok) {
    return NextResponse.json(result, { status: 400 });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "CREATE",
    entity: "leads",
    entityId: result.lead.id,
    details: { fullName: result.lead.fullName, leadType: result.lead.leadType },
  });

  return NextResponse.json({ ok: true, item: result.lead }, { status: 201 });
}
