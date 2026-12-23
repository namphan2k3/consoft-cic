import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { recordAuditLog } from "@/features/audit-logs/service";
import {
  deleteRedirectAdmin,
  getRedirectByIdAdmin,
  updateRedirectAdmin,
} from "@/features/redirects/service";

export async function GET(
  request: Request,
  context: { params: { id: string } },
) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const item = await getRedirectByIdAdmin(context.params.id);
  if (!item) {
    return NextResponse.json({ ok: false, error: "Không tìm thấy quy tắc chuyển hướng." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, item });
}

export async function PATCH(
  request: Request,
  context: { params: { id: string } },
) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const result = await updateRedirectAdmin(context.params.id, body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "UPDATE",
    entity: "redirects",
    entityId: result.item.id,
    details: { sourcePath: result.item.sourcePath, destinationPath: result.item.destinationPath },
  });

  return NextResponse.json({ ok: true, item: result.item });
}

export async function DELETE(
  request: Request,
  context: { params: { id: string } },
) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const existing = await getRedirectByIdAdmin(context.params.id);
  const deleted = await deleteRedirectAdmin(context.params.id);
  if (!deleted) {
    return NextResponse.json({ ok: false, error: "Không tìm thấy quy tắc chuyển hướng." }, { status: 404 });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "DELETE",
    entity: "redirects",
    entityId: context.params.id,
    details: existing ? { sourcePath: existing.sourcePath } : {},
  });

  return NextResponse.json({ ok: true, id: context.params.id });
}
