import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { revalidateStorefrontPaths } from "@/lib/revalidate-storefront";
import { recordAuditLog } from "@/features/audit-logs/service";
import {
  deleteProductAdmin,
  getProductByIdAdmin,
  updateProductAdmin,
} from "@/features/products/service";

export async function GET(
  request: Request,
  context: { params: { id: string } },
) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const item = await getProductByIdAdmin(context.params.id);
  if (!item) {
    return NextResponse.json({ ok: false, error: "Không tìm thấy sản phẩm." }, { status: 404 });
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

  const result = await updateProductAdmin(context.params.id, body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "UPDATE",
    entity: "products",
    entityId: result.item.id,
    details:
      body && typeof body === "object"
        ? { changedKeys: Object.keys(body as Record<string, unknown>), name: result.item.name }
        : {},
  });

  revalidateStorefrontPaths([
    "/san-pham",
    `/san-pham/${result.item.categorySlug}`,
    `/san-pham/${result.item.categorySlug}/${result.item.slug}`,
    "/en/products",
    `/en/products/${result.item.categorySlug}/${result.item.slug}`,
  ]);

  return NextResponse.json({ ok: true, item: result.item });
}

export async function DELETE(
  request: Request,
  context: { params: { id: string } },
) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const existing = await getProductByIdAdmin(context.params.id);
  const deleted = await deleteProductAdmin(context.params.id);
  if (!deleted) {
    return NextResponse.json({ ok: false, error: "Không tìm thấy sản phẩm." }, { status: 404 });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "DELETE",
    entity: "products",
    entityId: context.params.id,
    details: existing ? { name: existing.name, slug: existing.slug } : {},
  });

  revalidateStorefrontPaths(["/san-pham", "/en/products"]);
  return NextResponse.json({ ok: true, id: context.params.id });
}
