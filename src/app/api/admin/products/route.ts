import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { revalidateStorefrontPaths } from "@/lib/revalidate-storefront";
import { recordAuditLog } from "@/features/audit-logs/service";
import {
  createProductAdmin,
  listAllProductsAdmin,
} from "@/features/products/service";

export async function GET(request: Request) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const items = await listAllProductsAdmin();
  return NextResponse.json({ ok: true, items, total: items.length });
}

export async function POST(request: Request) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const result = await createProductAdmin(body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "CREATE",
    entity: "products",
    entityId: result.item.id,
    details: { name: result.item.name, slug: result.item.slug },
  });

  revalidateStorefrontPaths([
    "/san-pham",
    `/san-pham/${result.item.categorySlug}`,
    `/san-pham/${result.item.categorySlug}/${result.item.slug}`,
    "/en/products",
    `/en/products/${result.item.categorySlug}/${result.item.slug}`,
  ]);

  return NextResponse.json({ ok: true, item: result.item }, { status: 201 });
}
