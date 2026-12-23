import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { revalidateStorefrontPaths } from "@/lib/revalidate-storefront";
import { recordAuditLog } from "@/features/audit-logs/service";
import {
  deleteSupportAdmin,
  getSupportByIdAdmin,
  updateSupportAdmin,
} from "@/features/supports/service";

export async function GET(
  request: Request,
  context: { params: { id: string } },
) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const item = await getSupportByIdAdmin(context.params.id);
  if (!item) {
    return NextResponse.json({ ok: false, error: "Không tìm thấy nhân viên hỗ trợ." }, { status: 404 });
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

  const result = await updateSupportAdmin(context.params.id, body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "UPDATE",
    entity: "supports",
    entityId: result.item.id,
    details:
      body && typeof body === "object"
        ? { changedKeys: Object.keys(body as Record<string, unknown>), fullName: result.item.fullName }
        : {},
  });

  revalidateStorefrontPaths(["/", "/en"]);
  return NextResponse.json({ ok: true, item: result.item });
}

export async function DELETE(
  request: Request,
  context: { params: { id: string } },
) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const existing = await getSupportByIdAdmin(context.params.id);
  const deleted = await deleteSupportAdmin(context.params.id);
  if (!deleted) {
    return NextResponse.json({ ok: false, error: "Không tìm thấy nhân viên hỗ trợ." }, { status: 404 });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "DELETE",
    entity: "supports",
    entityId: context.params.id,
    details: existing ? { fullName: existing.fullName, region: existing.region } : {},
  });

  revalidateStorefrontPaths(["/", "/en"]);
  return NextResponse.json({ ok: true, id: context.params.id });
}
