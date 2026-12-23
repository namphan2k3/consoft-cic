import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";

export async function GET(request: Request) {
  const auth = await requireAdminApiAuth(request, "sales");
  if (!auth.ok) return auth.response;

  return NextResponse.json({
    ok: true,
    user: {
      id: auth.session.sub,
      email: auth.session.email,
      fullName: auth.session.fullName,
      role: auth.session.role,
    },
  });
}
