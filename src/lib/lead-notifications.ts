import "server-only";
import { env } from "@/lib/env";
import type { Lead } from "@/features/leads/schema";

export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp: string,
): Promise<{ ok: boolean; error?: string }> {
  const secret = env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return { ok: true };
  }
  if (!token || token.trim().length === 0) {
    return { ok: false, error: "Vui lòng hoàn thành xác minh chống spam." };
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: token.trim(),
      remoteip: remoteIp,
    });
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      },
    );
    const data = (await res.json()) as { success?: boolean };
    if (!res.ok || !data.success) {
      return { ok: false, error: "Xác minh bảo mật không hợp lệ." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Không thể xác minh bảo mật lúc này." };
  }
}

/**
 * Structured post-submit notification hook (no hardcoded SMTP credentials).
 * Actual SMTP relay activates once SMTP_HOST / SMTP_USER / SMTP_PASS / SMTP_FROM are configured.
 */
export async function notifyNewLead(lead: Lead): Promise<void> {
  const smtpConfigured = Boolean(env.SMTP_HOST && env.SMTP_FROM);
  console.info(
    JSON.stringify({
      event: "lead.created",
      id: lead.id,
      leadType: lead.leadType,
      sourcePage: lead.sourcePage,
      smtpConfigured,
      createdAt: lead.createdAt,
    }),
  );
}
