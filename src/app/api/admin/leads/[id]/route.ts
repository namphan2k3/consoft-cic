import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { recordAuditLog } from "@/features/audit-logs/service";
import { deleteLeadAdmin, getLeadById, updateLeadAdmin } from "@/features/leads/service";

export async function GET(
  request: Request,
  context: { params: { id: string } },
) {
  const auth = await requireAdminApiAuth(request, "sales");
  if (!auth.ok) return auth.response;

  const item = await getLeadById(context.params.id);
  if (!item) {
    return NextResponse.json({ ok: false, error: "Không tìm thấy yêu cầu." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, item });
}

export async function PATCH(
  request: Request,
  context: { params: { id: string } },
) {
  const auth = await requireAdminApiAuth(request, "sales");
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "JSON không hợp lệ." }, { status: 400 });
  }

  const result = await updateLeadAdmin(context.params.id, body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "UPDATE",
    entity: "leads",
    entityId: result.lead.id,
    details:
      body && typeof body === "object"
        ? { changedKeys: Object.keys(body as Record<string, unknown>), status: result.lead.status }
        : {},
  });

  return NextResponse.json({ ok: true, item: result.lead });
}

export async function DELETE(
  request: Request,
  context: { params: { id: string } },
) {
  const auth = await requireAdminApiAuth(request, "sales");
  if (!auth.ok) return auth.response;

  const deleted = await deleteLeadAdmin(context.params.id);
  if (!deleted) {
    return NextResponse.json({ ok: false, error: "Không tìm thấy yêu cầu." }, { status: 404 });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "DELETE",
    entity: "leads",
    entityId: context.params.id,
  });

  return NextResponse.json({ ok: true, id: context.params.id });
}
