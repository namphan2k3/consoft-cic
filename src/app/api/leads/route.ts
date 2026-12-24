import { NextResponse } from "next/server";
import { submitLead } from "@/features/leads/service";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import {
  notifyNewLead,
  verifyRecaptchaToken,
  verifyTurnstileToken,
} from "@/lib/lead-notifications";

export async function POST(request: Request) {
  const clientIp = extractClientIp(request);
  const limit = checkRateLimit(`leads:${clientIp}`);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Bạn thao tác quá nhanh. Vui lòng thử lại sau." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const obj = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const recaptchaToken =
    typeof obj.recaptchaToken === "string"
      ? obj.recaptchaToken
      : typeof obj["g-recaptcha-response"] === "string"
        ? obj["g-recaptcha-response"]
        : undefined;
  const recaptcha = await verifyRecaptchaToken(recaptchaToken, clientIp);
  if (!recaptcha.ok) {
    return NextResponse.json(
      { ok: false, error: recaptcha.error ?? "Xác minh Captcha thất bại." },
      { status: 403 },
    );
  }

  const rawTurnstile =
    typeof obj.turnstileToken === "string" ? obj.turnstileToken : undefined;
  const captcha = await verifyTurnstileToken(rawTurnstile, clientIp);
  if (!captcha.ok) {
    return NextResponse.json(
      { ok: false, error: captcha.error ?? "Xác minh bảo mật thất bại." },
      { status: 403 },
    );
  }

  const locale: "vi" | "en" = obj.locale === "en" ? "en" : "vi";

  const result = await submitLead(body);
  if (!result.ok) {
    return NextResponse.json(result, { status: 400 });
  }

  // Non-blocking notification hook (keeps HTTP 201 resilient if relay fails).
  try {
    await notifyNewLead(result.lead, locale);
  } catch {
    // intentionally swallowed after structured logging
  }

  return NextResponse.json(
    { ok: true, id: result.lead.id, leadType: result.lead.leadType },
    { status: 201 },
  );
}
