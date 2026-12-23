import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { revalidateStorefrontPaths } from "@/lib/revalidate-storefront";
import { recordAuditLog } from "@/features/audit-logs/service";
import {
  createCategoryAdmin,
  listAllCategoriesAdmin,
} from "@/features/categories/service";

export async function GET(request: Request) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const items = await listAllCategoriesAdmin();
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

  const result = await createCategoryAdmin(body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "CREATE",
    entity: "categories",
    entityId: result.item.id,
    details: { name: result.item.name, slug: result.item.slug },
  });

  revalidateStorefrontPaths([
    "/san-pham",
    `/san-pham/${result.item.slug}`,
    "/en/products",
    `/en/products/${result.item.slug}`,
  ]);

  return NextResponse.json({ ok: true, item: result.item }, { status: 201 });
}
