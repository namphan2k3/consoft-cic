import { NextResponse } from "next/server";
import { requireAdminApiAuth } from "@/lib/admin-auth";
import { isSmtpConfigured, verifySmtpConnection } from "@/lib/lead-mailer";

export async function POST(request: Request) {
  const auth = await requireAdminApiAuth(request, "super_admin");
  if (!auth.ok) return auth.response;

  if (!isSmtpConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error: "Chưa cấu hình đầy đủ thông số SMTP trên máy chủ.",
      },
      { status: 400 },
    );
  }

  const check = await verifySmtpConnection();
  if (!check.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: check.error ?? "Không thể kết nối máy chủ gửi email (SMTP).",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({
    ok: true,
    message: "Kết nối máy chủ gửi email (SMTP) hoạt động bình thường.",
  });
}
