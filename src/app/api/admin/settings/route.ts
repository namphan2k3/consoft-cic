import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { revalidateStorefrontPaths } from "@/lib/revalidate-storefront";
import { recordAuditLog } from "@/features/audit-logs/service";
import { getSiteSettings, updateSiteSettingsAdmin } from "@/features/settings/service";

export async function GET(request: Request) {
  const auth = await requireAdminApiAuth(request, "super_admin");
  if (!auth.ok) return auth.response;

  const item = await getSiteSettings();
  return NextResponse.json({ ok: true, item });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApiAuth(request, "super_admin");
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const result = await updateSiteSettingsAdmin(body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "UPDATE",
    entity: "site_settings",
    entityId: "general",
    details: { siteName: result.item.siteName },
  });

  revalidateStorefrontPaths(["/", "/en", "/lien-he", "/en/contact"]);
  return NextResponse.json({ ok: true, item: result.item });
}
