import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { revalidateStorefrontPaths } from "@/lib/revalidate-storefront";
import { recordAuditLog } from "@/features/audit-logs/service";
import { createPageAdmin, listAllPagesAdmin } from "@/features/pages/service";

export async function GET(request: Request) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const items = await listAllPagesAdmin();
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

  const result = await createPageAdmin(body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "CREATE",
    entity: "pages",
    entityId: result.item.id,
    details: { title: result.item.title, slug: result.item.slug },
  });

  revalidateStorefrontPaths([
    "/lien-he",
    "/en/contact",
    `/trang/${result.item.slug}`,
    `/en/pages/${result.item.slug}`,
  ]);

  return NextResponse.json({ ok: true, item: result.item }, { status: 201 });
}
