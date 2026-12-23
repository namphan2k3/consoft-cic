import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { recordAuditLog } from "@/features/audit-logs/service";
import { uploadMediaAssetAdmin } from "@/features/media/service";

export async function POST(request: Request) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "Dữ liệu tải lên không hợp lệ." }, { status: 400 });
  }

  const file = formData.get("file");
  const folder = String(formData.get("folder") ?? "general");
  if (!(file instanceof File)) {
    return NextResponse.json({ ok: false, error: "Vui lòng chọn tệp cần tải lên." }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const result = await uploadMediaAssetAdmin({
    originalName: file.name,
    buffer: Buffer.from(arrayBuffer),
    folder,
  });

  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  await recordAuditLog({
    session: auth.session,
    request,
    action: "UPLOAD",
    entity: "media_assets",
    entityId: result.item.id,
    details: { objectPath: result.item.objectPath, sizeBytes: result.item.sizeBytes },
  });

  return NextResponse.json(
    { ok: true, item: result.item, url: result.item.publicUrl },
    { status: 201 },
  );
}
