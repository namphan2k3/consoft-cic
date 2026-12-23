import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { revalidateStorefrontPaths } from "@/lib/revalidate-storefront";
import { recordAuditLog } from "@/features/audit-logs/service";
import {
  deleteArticleCategoryAdmin,
  getArticleCategoryByIdAdmin,
  updateArticleCategoryAdmin,
} from "@/features/articles/service";

export async function GET(
  request: Request,
  context: { params: { id: string } },
) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const item = await getArticleCategoryByIdAdmin(context.params.id);
  if (!item) {
    return NextResponse.json({ ok: false, error: "Không tìm thấy chuyên mục." }, { status: 404 });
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

  const result = await updateArticleCategoryAdmin(context.params.id, body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "UPDATE",
    entity: "article_categories",
    entityId: result.item.id,
    details:
      body && typeof body === "object"
        ? { changedKeys: Object.keys(body as Record<string, unknown>), name: result.item.name }
        : {},
  });

  revalidateStorefrontPaths(["/", "/tin-tuc", "/en/news"]);
  return NextResponse.json({ ok: true, item: result.item });
}

export async function DELETE(
  request: Request,
  context: { params: { id: string } },
) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const existing = await getArticleCategoryByIdAdmin(context.params.id);
  const result = await deleteArticleCategoryAdmin(context.params.id);
  if (!result.ok) {
    return NextResponse.json(
      result.status === 409
        ? { ok: false, error: result.error, dependencies: result.dependencies }
        : { ok: false, error: result.error },
      { status: result.status },
    );
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "DELETE",
    entity: "article_categories",
    entityId: context.params.id,
    details: existing ? { name: existing.name, slug: existing.slug } : {},
  });

  revalidateStorefrontPaths(["/", "/tin-tuc", "/en/news"]);
  return NextResponse.json({ ok: true, id: context.params.id });
}
