import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { revalidateStorefrontPaths } from "@/lib/revalidate-storefront";
import { recordAuditLog } from "@/features/audit-logs/service";
import {
  createProductFeatureAdmin,
  getProductByIdAdmin,
  listProductFeaturesAdmin,
} from "@/features/products/service";

export async function GET(
  request: Request,
  context: { params: { id: string } },
) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const items = await listProductFeaturesAdmin(context.params.id);
  return NextResponse.json({ ok: true, items, total: items.length });
}

export async function POST(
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

  const result = await createProductFeatureAdmin(context.params.id, body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "CREATE",
    entity: "product_features",
    entityId: result.item.id,
    details: { productId: context.params.id, title: result.item.title },
  });

  const product = await getProductByIdAdmin(context.params.id);
  if (product) {
    revalidateStorefrontPaths([
      `/san-pham/${product.categorySlug}/${product.slug}`,
      `/en/products/${product.categorySlug}/${product.slug}`,
    ]);
  }

  return NextResponse.json({ ok: true, item: result.item }, { status: 201 });
}
