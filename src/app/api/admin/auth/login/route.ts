import { NextResponse } from "next/server";
import { z } from "zod";
import { authenticateAdminUser } from "@/features/admin-users/service";
import { recordAuditLog } from "@/features/audit-logs/service";
import { attachAdminSessionCookie } from "@/lib/admin-auth";
import { signAdminSession } from "@/lib/admin-session";
import { env } from "@/lib/env";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";

const loginSchema = z.object({
  identifier: z.string().trim().max(150).optional(),
  email: z.string().trim().max(150).optional(),
  password: z.string().min(1, "Vui lòng nhập mật khẩu."),
});

export async function POST(request: Request) {
  const clientIp = extractClientIp(request);
  const limit = checkRateLimit(`admin-login:${clientIp}`, 10, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Quá nhiều lần đăng nhập sai. Vui lòng thử lại sau." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ." },
      { status: 400 },
    );
  }

  const loginId = (parsed.data.identifier || parsed.data.email || "").trim();
  if (!loginId) {
    return NextResponse.json(
      { ok: false, error: "Vui lòng nhập email hoặc tên đăng nhập." },
      { status: 400 },
    );
  }

  const user = await authenticateAdminUser(loginId, parsed.data.password);
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Tài khoản hoặc mật khẩu không đúng." },
      { status: 401 },
    );
  }

  let token: string;
  try {
    token = signAdminSession(user, { secret: env.ADMIN_SESSION_SECRET });
  } catch (err) {
    console.error("[admin login] signing error:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { ok: false, error: "Hệ thống chưa cấu hình ADMIN_SESSION_SECRET hợp lệ." },
      { status: 500 },
    );
  }

  const now = Math.floor(Date.now() / 1000);
  await recordAuditLog({
    session: {
      sub: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      iat: now,
      exp: now + 3600,
    },
    request,
    action: "LOGIN",
    entity: "admin_users",
    entityId: user.id,
  });

  const res = NextResponse.json({ ok: true, user });
  attachAdminSessionCookie(res, token);
  return res;
}
