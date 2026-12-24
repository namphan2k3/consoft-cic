import "server-only";
import { env } from "@/lib/env";
import { isSmtpConfigured, sendLeadEmails } from "@/lib/lead-mailer";
import { getSiteSettings } from "@/features/settings/service";
import type { Lead } from "@/features/leads/schema";
import type { SiteSettings } from "@/features/settings/schema";

const FALLBACK_SETTINGS: SiteSettings = {
  siteName: "CIC",
  siteNameEn: "CIC",
  seoTitle: "",
  seoTitleEn: "",
  seoDescription: "",
  seoDescriptionEn: "",
  seoKeywords: "",
  seoKeywordsEn: "",
  hotline: "",
  hotlineSecondary: "",
  telephone: "",
  email: "",
  leadNotificationEmail: "",
  facebookUrl: "",
  youtubeUrl: "",
  zaloUrl: "",
  hnOffice: {
    title: "",
    titleEn: "",
    address: "",
    addressEn: "",
    telephone: "",
    hotline: "",
    fax: "",
    email: "",
  },
  hcmOffice: {
    title: "",
    titleEn: "",
    address: "",
    addressEn: "",
    telephone: "",
    hotline: "",
    fax: "",
    email: "",
  },
};

export function isRecaptchaConfigured(): boolean {
  const siteKey = (
    process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ??
    env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ??
    ""
  ).trim();
  const secretKey = (process.env.RECAPTCHA_SECRET_KEY ?? env.RECAPTCHA_SECRET_KEY ?? "").trim();
  return Boolean(siteKey && secretKey);
}

export async function verifyRecaptchaToken(
  token: string | undefined,
  remoteIp: string,
  secretOverride?: string,
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const secret = (
    secretOverride ??
    process.env.RECAPTCHA_SECRET_KEY ??
    env.RECAPTCHA_SECRET_KEY ??
    ""
  ).trim();
  if (!secret) {
    return { ok: true, skipped: true };
  }
  if (!token || token.trim().length === 0) {
    return { ok: false, error: "Vui lòng xác nhận Captcha trước khi gửi." };
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: token.trim(),
      remoteip: remoteIp,
    });
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    const data = (await res.json()) as { success?: boolean };
    if (!res.ok || data.success !== true) {
      return {
        ok: false,
        error: "Xác minh Captcha không hợp lệ hoặc đã hết hạn. Vui lòng thử lại.",
      };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Không thể xác minh Captcha lúc này. Vui lòng thử lại." };
  }
}

export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp: string,
): Promise<{ ok: boolean; error?: string }> {
  const secret = (process.env.TURNSTILE_SECRET_KEY ?? env.TURNSTILE_SECRET_KEY ?? "").trim();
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
 * Post-submit lead notification hook: dispatches admin alert + customer auto-reply
 * over configured SMTP relay and emits structured JSON log without exposing secrets.
 */
export async function notifyNewLead(
  lead: Lead,
  locale: "vi" | "en" = "vi",
): Promise<void> {
  let settings = FALLBACK_SETTINGS;
  try {
    settings = await getSiteSettings();
  } catch {
    // keep fallback settings so email dispatch does not crash lead capture
  }

  const smtpConfigured = isSmtpConfigured();
  const mailResult = await sendLeadEmails(lead, {
    locale,
    settings,
    siteUrl: env.NEXT_PUBLIC_SITE_URL,
  });

  console.info(
    JSON.stringify({
      event: "lead.created",
      id: lead.id,
      leadType: lead.leadType,
      sourcePage: lead.sourcePage,
      smtpConfigured,
      adminSent: mailResult.adminSent,
      customerSent: mailResult.customerSent,
      errorCount: mailResult.errors.length,
      createdAt: lead.createdAt,
    }),
  );
}
