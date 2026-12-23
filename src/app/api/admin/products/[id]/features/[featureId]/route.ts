import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { revalidateStorefrontPaths } from "@/lib/revalidate-storefront";
import { recordAuditLog } from "@/features/audit-logs/service";
import {
  deleteProductFeatureAdmin,
  getProductByIdAdmin,
  updateProductFeatureAdmin,
} from "@/features/products/service";

export async function PATCH(
  request: Request,
  context: { params: { id: string; featureId: string } },
) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const result = await updateProductFeatureAdmin(
    context.params.id,
    context.params.featureId,
    body,
  );
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "UPDATE",
    entity: "product_features",
    entityId: result.item.id,
    details:
      body && typeof body === "object"
        ? {
            productId: context.params.id,
            changedKeys: Object.keys(body as Record<string, unknown>),
            title: result.item.title,
          }
        : {},
  });

  const product = await getProductByIdAdmin(context.params.id);
  if (product) {
    revalidateStorefrontPaths([
      `/san-pham/${product.categorySlug}/${product.slug}`,
      `/en/products/${product.categorySlug}/${product.slug}`,
    ]);
  }

  return NextResponse.json({ ok: true, item: result.item });
}

export async function DELETE(
  request: Request,
  context: { params: { id: string; featureId: string } },
) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const deleted = await deleteProductFeatureAdmin(
    context.params.id,
    context.params.featureId,
  );
  if (!deleted) {
    return NextResponse.json({ ok: false, error: "Không tìm thấy mục tính năng." }, { status: 404 });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "DELETE",
    entity: "product_features",
    entityId: context.params.featureId,
    details: { productId: context.params.id },
  });

  const product = await getProductByIdAdmin(context.params.id);
  if (product) {
    revalidateStorefrontPaths([
      `/san-pham/${product.categorySlug}/${product.slug}`,
      `/en/products/${product.categorySlug}/${product.slug}`,
    ]);
  }

  return NextResponse.json({ ok: true, id: context.params.featureId });
}
