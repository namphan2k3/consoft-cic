import "server-only";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_TTL_SECONDS,
  hasAdminRole,
  verifyAdminSession,
  type AdminRole,
  type AdminSessionPayload,
} from "./admin-session";

export type { AdminRole, AdminSessionPayload };

function extractCookieFromHeader(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(";");
  for (const part of pairs) {
    const eq = part.indexOf("=");
    if (eq <= 0) continue;
    const key = part.slice(0, eq).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(eq + 1).trim());
    }
  }
  return null;
}

/**
 * Server Component session reader. Never falls back to a default admin user.
 */
export function getServerAdminSession(): AdminSessionPayload | null {
  const token = cookies().get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminSession(token, { secret: env.ADMIN_SESSION_SECRET });
}

export type AdminApiAuthResult =
  | { ok: true; session: AdminSessionPayload }
  | { ok: false; response: NextResponse };

/**
 * Mandatory Zero-Trust guard for every `/api/admin/**` route handler (except login) and `/api/upload`.
 */
export async function requireAdminApiAuth(
  request: Request,
  minRole: AdminRole = "sales",
): Promise<AdminApiAuthResult> {
  const token = extractCookieFromHeader(
    request.headers.get("cookie"),
    ADMIN_SESSION_COOKIE,
  );
  const session = verifyAdminSession(token, { secret: env.ADMIN_SESSION_SECRET });
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Chưa đăng nhập hoặc phiên đã hết hạn." },
        { status: 401 },
      ),
    };
  }
  if (!hasAdminRole(session.role, minRole)) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Bạn không có quyền thực hiện thao tác này." },
        { status: 403 },
      ),
    };
  }
  return { ok: true, session };
}

export function attachAdminSessionCookie(res: NextResponse, token: string): void {
  res.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: ADMIN_SESSION_TTL_SECONDS,
    secure: process.env.NODE_ENV === "production",
  });
}

export function clearAdminSessionCookie(res: NextResponse): void {
  res.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    secure: process.env.NODE_ENV === "production",
  });
}
