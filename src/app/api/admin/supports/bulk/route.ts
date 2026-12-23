import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { revalidateStorefrontPaths } from "@/lib/revalidate-storefront";
import { recordAuditLog } from "@/features/audit-logs/service";
import { bulkActionSupportsAdmin } from "@/features/supports/service";

export async function POST(request: Request) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  let body: { action?: string; ids?: string[] };
  try {
    body = (await request.json()) as { action?: string; ids?: string[] };
  } catch {
    return NextResponse.json({ ok: false, error: "Dữ liệu gửi lên không hợp lệ." }, { status: 400 });
  }

  const result = await bulkActionSupportsAdmin(body);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: body.action === "delete" ? "DELETE" : "UPDATE",
    entity: "supports",
    entityId: "bulk",
    details: { bulk: true, operation: body.action, affected: result.affected },
  });
  revalidateStorefrontPaths(["/", "/lien-he"]);

  return NextResponse.json({ ok: true, affected: result.affected });
}
