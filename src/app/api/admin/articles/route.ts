import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { revalidateStorefrontPaths } from "@/lib/revalidate-storefront";
import { recordAuditLog } from "@/features/audit-logs/service";
import { createArticleAdmin, listAllArticlesAdmin } from "@/features/articles/service";

export async function GET(request: Request) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const items = await listAllArticlesAdmin();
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

  const result = await createArticleAdmin(body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "CREATE",
    entity: "articles",
    entityId: result.item.id,
    details: { title: result.item.title, slug: result.item.slug },
  });

  revalidateStorefrontPaths([
    "/tin-tuc",
    `/tin-tuc/${result.item.slug}`,
    "/en/news",
    `/en/news/${result.item.slug}`,
    `/gioi-thieu/${result.item.slug}`,
    `/en/about/${result.item.slug}`,
  ]);

  return NextResponse.json({ ok: true, item: result.item }, { status: 201 });
}
