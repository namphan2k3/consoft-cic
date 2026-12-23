import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { getDashboardMetrics } from "@/features/dashboard/service";

export async function GET(request: Request) {
  const auth = await requireAdminApiAuth(request, "sales");
  if (!auth.ok) return auth.response;

  const metrics = await getDashboardMetrics();
  return NextResponse.json({ ok: true, data: metrics });
}
