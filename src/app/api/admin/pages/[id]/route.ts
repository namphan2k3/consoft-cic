import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { revalidateStorefrontPaths } from "@/lib/revalidate-storefront";
import { recordAuditLog } from "@/features/audit-logs/service";
import {
  deletePageAdmin,
  getPageByIdAdmin,
  updatePageAdmin,
} from "@/features/pages/service";

export async function GET(
  request: Request,
  context: { params: { id: string } },
) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const item = await getPageByIdAdmin(context.params.id);
  if (!item) {
    return NextResponse.json({ ok: false, error: "Không tìm thấy trang tĩnh." }, { status: 404 });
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

  const result = await updatePageAdmin(context.params.id, body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "UPDATE",
    entity: "pages",
    entityId: result.item.id,
    details:
      body && typeof body === "object"
        ? { changedKeys: Object.keys(body as Record<string, unknown>), slug: result.item.slug }
        : {},
  });

  revalidateStorefrontPaths([
    "/lien-he",
    "/en/contact",
    `/trang/${result.item.slug}`,
    `/en/pages/${result.item.slug}`,
  ]);

  return NextResponse.json({ ok: true, item: result.item });
}

export async function DELETE(
  request: Request,
  context: { params: { id: string } },
) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const existing = await getPageByIdAdmin(context.params.id);
  const result = await deletePageAdmin(context.params.id);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "DELETE",
    entity: "pages",
    entityId: context.params.id,
    details: existing ? { title: existing.title, slug: existing.slug } : {},
  });

  revalidateStorefrontPaths(["/lien-he", "/en/contact"]);
  return NextResponse.json({ ok: true, id: context.params.id });
}
