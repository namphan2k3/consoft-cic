import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { listMediaLibraryAdmin } from "@/features/media/service";

export async function GET(request: Request) {
  const auth = await requireAdminApiAuth(request, "editor");
  if (!auth.ok) return auth.response;

  const data = await listMediaLibraryAdmin();
  return NextResponse.json({ ok: true, ...data });
}
