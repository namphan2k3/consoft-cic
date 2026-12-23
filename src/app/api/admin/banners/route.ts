import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { revalidateStorefrontPaths } from "@/lib/revalidate-storefront";
import { recordAuditLog } from "@/features/audit-logs/service";
import { createBannerAdmin, listAllBannersAdmin } from "@/features/banners/service";

export async function GET(request: Request) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const items = await listAllBannersAdmin();
  return NextResponse.json({ ok: true, items });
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

  const result = await createBannerAdmin(body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "CREATE",
    entity: "banners",
    entityId: result.item.id,
    details: { groupKey: result.item.groupKey, title: result.item.title },
  });

  revalidateStorefrontPaths(["/", "/en", "/san-pham", "/tin-tuc", "/lien-he"]);
  return NextResponse.json({ ok: true, item: result.item }, { status: 201 });
}
