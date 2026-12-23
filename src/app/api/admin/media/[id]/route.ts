import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { recordAuditLog } from "@/features/audit-logs/service";
import { deleteMediaAssetAdmin } from "@/features/media/service";

export async function DELETE(
  request: Request,
  context: { params: { id: string } },
) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const result = await deleteMediaAssetAdmin(context.params.id);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "DELETE",
    entity: "media_assets",
    entityId: result.item.id,
    details: { objectPath: result.item.objectPath },
  });

  return NextResponse.json({ ok: true, id: result.item.id });
}
