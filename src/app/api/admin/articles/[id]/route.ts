import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { revalidateStorefrontPaths } from "@/lib/revalidate-storefront";
import { recordAuditLog } from "@/features/audit-logs/service";
import {
  deleteArticleAdmin,
  getArticleByIdAdmin,
  updateArticleAdmin,
} from "@/features/articles/service";

export async function GET(
  request: Request,
  context: { params: { id: string } },
) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const item = await getArticleByIdAdmin(context.params.id);
  if (!item) {
    return NextResponse.json({ ok: false, error: "Không tìm thấy bài viết." }, { status: 404 });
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

  const result = await updateArticleAdmin(context.params.id, body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "UPDATE",
    entity: "articles",
    entityId: result.item.id,
    details:
      body && typeof body === "object"
        ? { changedKeys: Object.keys(body as Record<string, unknown>), title: result.item.title }
        : {},
  });

  revalidateStorefrontPaths([
    "/tin-tuc",
    `/tin-tuc/${result.item.slug}`,
    "/en/news",
    `/en/news/${result.item.slug}`,
    `/gioi-thieu/${result.item.slug}`,
    `/en/about/${result.item.slug}`,
  ]);

  return NextResponse.json({ ok: true, item: result.item });
}

export async function DELETE(
  request: Request,
  context: { params: { id: string } },
) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const existing = await getArticleByIdAdmin(context.params.id);
  const deleted = await deleteArticleAdmin(context.params.id);
  if (!deleted) {
    return NextResponse.json({ ok: false, error: "Không tìm thấy bài viết." }, { status: 404 });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "DELETE",
    entity: "articles",
    entityId: context.params.id,
    details: existing ? { title: existing.title, slug: existing.slug } : {},
  });

  revalidateStorefrontPaths(["/tin-tuc", "/en/news"]);
  return NextResponse.json({ ok: true, id: context.params.id });
}
