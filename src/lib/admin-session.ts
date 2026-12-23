import crypto from "node:crypto";

export type AdminRole = "sales" | "editor" | "super_admin";

export interface AdminSessionPayload {
  sub: string;
  email: string;
  fullName: string;
  role: AdminRole;
  iat: number;
  exp: number;
}

export const ADMIN_SESSION_COOKIE = "consoft_admin_session";
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

const ROLE_RANK: Record<AdminRole, number> = {
  sales: 1,
  editor: 2,
  super_admin: 3,
};

export function hasAdminRole(actual: AdminRole, required: AdminRole): boolean {
  return (ROLE_RANK[actual] ?? 0) >= (ROLE_RANK[required] ?? 99);
}

function getSigningSecret(overrideSecret?: string): string {
  const secret = (overrideSecret ?? process.env.ADMIN_SESSION_SECRET ?? "").trim();
  if (secret.length < 32) {
    throw new Error(
      "[consoft-web auth] ADMIN_SESSION_SECRET must be set and >= 32 characters.",
    );
  }
  return secret;
}

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url");
}

function fromBase64Url(input: string): string {
  return Buffer.from(input, "base64url").toString("utf-8");
}

function computeSignature(bodyB64: string, secret: string): Buffer {
  return crypto.createHmac("sha256", secret).update(bodyB64).digest();
}

export function signAdminSession(
  user: { id: string; email: string; fullName: string; role: AdminRole },
  options?: { secret?: string; nowSeconds?: number; ttlSeconds?: number },
): string {
  const secret = getSigningSecret(options?.secret);
  const now = options?.nowSeconds ?? Math.floor(Date.now() / 1000);
  const ttl = options?.ttlSeconds ?? ADMIN_SESSION_TTL_SECONDS;
  const payload: AdminSessionPayload = {
    sub: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    iat: now,
    exp: now + ttl,
  };
  const bodyB64 = toBase64Url(JSON.stringify(payload));
  const sigB64 = computeSignature(bodyB64, secret).toString("base64url");
  return `${bodyB64}.${sigB64}`;
}

export function verifyAdminSession(
  token: string | undefined | null,
  options?: { secret?: string; nowSeconds?: number },
): AdminSessionPayload | null {
  if (!token || typeof token !== "string") return null;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0 || dotIdx === token.length - 1) return null;
  const bodyB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);
  if (sigB64.includes(".")) return null;

  let secret: string;
  try {
    secret = getSigningSecret(options?.secret);
  } catch {
    return null;
  }

  try {
    const expectedSig = computeSignature(bodyB64, secret);
    const providedSig = Buffer.from(sigB64, "base64url");
    if (expectedSig.length !== providedSig.length) return null;
    if (!crypto.timingSafeEqual(expectedSig, providedSig)) return null;

    const parsed = JSON.parse(fromBase64Url(bodyB64)) as Partial<AdminSessionPayload>;
    if (
      !parsed.sub ||
      !parsed.email ||
      !parsed.role ||
      !(parsed.role in ROLE_RANK) ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }
    const now = options?.nowSeconds ?? Math.floor(Date.now() / 1000);
    if (parsed.exp <= now) return null;

    return {
      sub: String(parsed.sub),
      email: String(parsed.email),
      fullName: String(parsed.fullName ?? parsed.email),
      role: parsed.role,
      iat: Number(parsed.iat ?? now),
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}
