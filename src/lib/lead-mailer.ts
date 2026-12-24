import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { env } from "@/lib/env";
import type { Lead } from "@/features/leads/schema";
import type { SiteSettings } from "@/features/settings/schema";

const EMAIL_BASIC_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LEAD_TYPE_LABEL_VI: Record<Lead["leadType"], string> = {
  contact: "Liên hệ",
  trial: "Đăng ký dùng thử",
  pricing: "Yêu cầu báo giá",
};

const LEAD_TYPE_LABEL_EN: Record<Lead["leadType"], string> = {
  contact: "Contact inquiry",
  trial: "Trial request",
  pricing: "Pricing request",
};

function getSmtpConfig() {
  const host = (process.env.SMTP_HOST ?? env.SMTP_HOST ?? "").trim();
  const port = Number((process.env.SMTP_PORT ?? env.SMTP_PORT ?? "587").trim()) || 587;
  const secure = (process.env.SMTP_SECURE ?? env.SMTP_SECURE ?? "false").trim() === "true";
  const user = (process.env.SMTP_USER ?? env.SMTP_USER ?? "").trim();
  const pass = (process.env.SMTP_PASS ?? env.SMTP_PASS ?? "").trim();
  const fromEmail = (process.env.SMTP_FROM ?? env.SMTP_FROM ?? user).trim();
  const fromName = (process.env.SMTP_FROM_NAME ?? env.SMTP_FROM_NAME ?? "No Reply - Consoft CIC").trim();
  return { host, port, secure, user, pass, fromEmail, fromName };
}

export function isSmtpConfigured(): boolean {
  const cfg = getSmtpConfig();
  return Boolean(cfg.host && cfg.user && cfg.pass && cfg.fromEmail);
}

export function getSafeSmtpSummary(): { configured: boolean; host: string; from: string } {
  const cfg = getSmtpConfig();
  return {
    configured: isSmtpConfigured(),
    host: cfg.host,
    from: cfg.fromEmail,
  };
}

export function createSmtpTransport(): Transporter {
  const cfg = getSmtpConfig();
  return nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
}

export async function verifySmtpConnection(): Promise<{ ok: boolean; error?: string }> {
  if (!isSmtpConfigured()) {
    return {
      ok: false,
      error: "Chưa cấu hình đầy đủ thông số SMTP trong biến môi trường máy chủ.",
    };
  }
  const transport = createSmtpTransport();
  try {
    await transport.verify();
    return { ok: true };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : "Không thể kết nối máy chủ SMTP.";
    const cfg = getSmtpConfig();
    const safeMsg = cfg.pass ? rawMsg.split(cfg.pass).join("***") : rawMsg;
    return {
      ok: false,
      error: `Không thể xác thực SMTP (${cfg.host}:${cfg.port}): ${safeMsg}`,
    };
  } finally {
    transport.close();
  }
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function parseRecipients(raw: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(/[,;]/)) {
    const email = part.trim();
    if (!email || !EMAIL_BASIC_REGEX.test(email)) continue;
    const key = email.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(email);
    }
  }
  return out;
}

export interface EmailContent {
  subject: string;
  html: string;
  text: string;
}

export function buildAdminLeadEmail(
  lead: Lead,
  options: { settings: SiteSettings; siteUrl?: string },
): EmailContent {
  const { settings, siteUrl = "https://consoft.vn" } = options;
  const label = LEAD_TYPE_LABEL_VI[lead.leadType];
  const subject = lead.subject?.trim() || `${label} từ website`;
  const companyAndAddress = [lead.company, lead.address]
    .map((s) => s.trim())
    .filter(Boolean)
    .join(" - ");
  const companyName = settings.siteName || "CIC";
  const hnAddress = settings.hnOffice.address || "";
  const hnTel = settings.hnOffice.telephone || settings.telephone || "";
  const hnHotline = settings.hnOffice.hotline || settings.hotline || "";

  const html = `
<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#0F172A;">
  <p>Xin chào Admin!</p>
  <p>Có một <strong>${escapeHtml(label.toLowerCase())}</strong> từ website <a href="${escapeHtml(siteUrl)}">${escapeHtml(siteUrl)}</a> với nội dung như sau:</p>
  <table cellpadding="6" cellspacing="0" border="0" style="border-collapse:collapse;width:100%;max-width:640px;border:1px solid #E2E8F0;">
    <tr><td style="width:150px;background:#F8FAFC;font-weight:bold;border:1px solid #E2E8F0;">Loại yêu cầu</td><td style="border:1px solid #E2E8F0;">${escapeHtml(label)}</td></tr>
    <tr><td style="background:#F8FAFC;font-weight:bold;border:1px solid #E2E8F0;">Họ và tên</td><td style="border:1px solid #E2E8F0;">${escapeHtml(lead.fullName)}</td></tr>
    <tr><td style="background:#F8FAFC;font-weight:bold;border:1px solid #E2E8F0;">Công ty / Địa chỉ</td><td style="border:1px solid #E2E8F0;">${escapeHtml(companyAndAddress || "-")}</td></tr>
    <tr><td style="background:#F8FAFC;font-weight:bold;border:1px solid #E2E8F0;">Điện thoại</td><td style="border:1px solid #E2E8F0;">${escapeHtml(lead.phone || "-")}</td></tr>
    <tr><td style="background:#F8FAFC;font-weight:bold;border:1px solid #E2E8F0;">Email</td><td style="border:1px solid #E2E8F0;">${escapeHtml(lead.email)}</td></tr>
    <tr><td style="background:#F8FAFC;font-weight:bold;border:1px solid #E2E8F0;">Tiêu đề</td><td style="border:1px solid #E2E8F0;">${escapeHtml(subject)}</td></tr>
    <tr><td style="background:#F8FAFC;font-weight:bold;border:1px solid #E2E8F0;">Nội dung</td><td style="border:1px solid #E2E8F0;white-space:pre-line;">${escapeHtml(lead.message || "-")}</td></tr>
    <tr><td style="background:#F8FAFC;font-weight:bold;border:1px solid #E2E8F0;">Trang gửi</td><td style="border:1px solid #E2E8F0;">${escapeHtml(lead.sourcePage || "-")}</td></tr>
    <tr><td style="background:#F8FAFC;font-weight:bold;border:1px solid #E2E8F0;">Thời gian</td><td style="border:1px solid #E2E8F0;">${escapeHtml(lead.createdAt)}</td></tr>
  </table>
  <p style="margin-top:16px;">Thanks &amp; Regards,<br/><strong>${escapeHtml(companyName)}</strong></p>
  <hr style="border:none;border-top:1px solid #E2E8F0;margin:16px 0;"/>
  <p style="font-size:12.5px;color:#475569;">${escapeHtml(hnAddress)}${hnTel ? ` | ĐT: ${escapeHtml(hnTel)}` : ""}${hnHotline ? ` | Hotline: ${escapeHtml(hnHotline)}` : ""}</p>
</div>`.trim();

  const text = [
    "Xin chào Admin!",
    `Có một ${label.toLowerCase()} từ website ${siteUrl}:`,
    `Họ và tên: ${lead.fullName}`,
    `Công ty / Địa chỉ: ${companyAndAddress || "-"}`,
    `Điện thoại: ${lead.phone || "-"}`,
    `Email: ${lead.email}`,
    `Tiêu đề: ${subject}`,
    `Nội dung: ${lead.message || "-"}`,
    `Trang gửi: ${lead.sourcePage || "-"}`,
    `Thời gian: ${lead.createdAt}`,
    "",
    companyName,
  ].join("\n");

  return { subject, html, text };
}

export function buildCustomerAutoReplyEmail(
  lead: Lead,
  options: { locale: "vi" | "en"; settings: SiteSettings },
): EmailContent {
  const { locale, settings } = options;
  const isEn = locale === "en";
  const companyName = isEn ? settings.siteNameEn || settings.siteName : settings.siteName;
  const hotline = settings.hotline || settings.hnOffice.hotline || "";
  const contactEmail = settings.leadNotificationEmail
    ? parseRecipients(settings.leadNotificationEmail)[0] ?? settings.email
    : settings.email;
  const address = isEn ? settings.hnOffice.addressEn || settings.hnOffice.address : settings.hnOffice.address;

  const subject = isEn
    ? `Thank you for contacting ${companyName}`
    : "Thông tin phản hồi";

  const label = isEn ? LEAD_TYPE_LABEL_EN[lead.leadType] : LEAD_TYPE_LABEL_VI[lead.leadType];

  const html = isEn
    ? `
<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#0F172A;">
  <p>Hi <strong>${escapeHtml(lead.fullName)}</strong>!</p>
  <p>Thank you for submitting your ${escapeHtml(label.toLowerCase())}. We will confirm your request and contact you as soon as possible.</p>
  ${hotline || contactEmail ? `<p>For urgent support, please contact us via Hotline: <strong>${escapeHtml(hotline || "-")}</strong>${contactEmail ? ` | Email: <a href="mailto:${escapeHtml(contactEmail)}">${escapeHtml(contactEmail)}</a>` : ""}.</p>` : ""}
  <p>Thanks &amp; Best regards,<br/><strong>${escapeHtml(companyName)}</strong></p>
  <hr style="border:none;border-top:1px solid #E2E8F0;margin:16px 0;"/>
  <p style="font-size:12.5px;color:#475569;">${escapeHtml(address)}</p>
</div>`.trim()
    : `
<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#0F172A;">
  <p>Xin chào <strong>${escapeHtml(lead.fullName)}</strong>!</p>
  <p>Cảm ơn quý khách đã gửi <strong>${escapeHtml(label.toLowerCase())}</strong>. Chúng tôi sẽ xác nhận yêu cầu và liên hệ với quý khách trong thời gian sớm nhất.</p>
  ${hotline || contactEmail ? `<p>Trong trường hợp cần hỗ trợ khẩn cấp, vui lòng liên hệ đường dây nóng: <strong>${escapeHtml(hotline || "-")}</strong>${contactEmail ? ` | Email: <a href="mailto:${escapeHtml(contactEmail)}">${escapeHtml(contactEmail)}</a>` : ""}.</p>` : ""}
  <p>Thanks &amp; Best regards,<br/><strong>${escapeHtml(companyName)}</strong></p>
  <hr style="border:none;border-top:1px solid #E2E8F0;margin:16px 0;"/>
  <p style="font-size:12.5px;color:#475569;">${escapeHtml(address)}</p>
</div>`.trim();

  const text = isEn
    ? `Hi ${lead.fullName}!\nThank you for submitting your ${label.toLowerCase()}. We will contact you as soon as possible.\nHotline: ${hotline} | Email: ${contactEmail}\n${companyName}`
    : `Xin chào ${lead.fullName}!\nCảm ơn quý khách đã gửi ${label.toLowerCase()}. Chúng tôi sẽ liên hệ với quý khách trong thời gian sớm nhất.\nHotline: ${hotline} | Email: ${contactEmail}\n${companyName}`;

  return { subject, html, text };
}

export interface SendLeadEmailsResult {
  skipped?: boolean;
  adminSent: boolean;
  customerSent: boolean;
  errors: string[];
}

export async function sendLeadEmails(
  lead: Lead,
  options: {
    locale?: "vi" | "en";
    settings: SiteSettings;
    siteUrl?: string;
    transport?: Transporter;
  },
): Promise<SendLeadEmailsResult> {
  const { locale = "vi", settings, siteUrl = env.NEXT_PUBLIC_SITE_URL } = options;
  const usingInjectedTransport = Boolean(options.transport);
  if (!usingInjectedTransport && (!isSmtpConfigured() || process.env.NODE_ENV === "test")) {
    return { skipped: true, adminSent: false, customerSent: false, errors: [] };
  }

  const cfg = getSmtpConfig();
  const fromHeader = cfg.fromEmail
    ? `"${cfg.fromName.replace(/"/g, "")}" <${cfg.fromEmail}>`
    : `"${cfg.fromName.replace(/"/g, "")}" <no-reply@consoft.vn>`;
  const adminRecipients = parseRecipients(
    settings.leadNotificationEmail || process.env.LEAD_NOTIFICATION_EMAIL || env.LEAD_NOTIFICATION_EMAIL || settings.email,
  );
  const transport = options.transport ?? createSmtpTransport();
  const errors: string[] = [];
  let adminSent = false;
  let customerSent = false;

  try {
    if (adminRecipients.length > 0) {
      const adminMail = buildAdminLeadEmail(lead, { settings, siteUrl });
      try {
        await transport.sendMail({
          from: fromHeader,
          to: adminRecipients.join(", "),
          replyTo: EMAIL_BASIC_REGEX.test(lead.email) ? lead.email : undefined,
          subject: adminMail.subject,
          html: adminMail.html,
          text: adminMail.text,
        });
        adminSent = true;
      } catch (err) {
        errors.push(`admin:${err instanceof Error ? err.message : "send_failed"}`);
      }
    }

    if (EMAIL_BASIC_REGEX.test(lead.email)) {
      const customerMail = buildCustomerAutoReplyEmail(lead, { locale, settings });
      try {
        await transport.sendMail({
          from: fromHeader,
          to: lead.email,
          replyTo: adminRecipients[0] || settings.email || undefined,
          subject: customerMail.subject,
          html: customerMail.html,
          text: customerMail.text,
        });
        customerSent = true;
      } catch (err) {
        errors.push(`customer:${err instanceof Error ? err.message : "send_failed"}`);
      }
    }
  } finally {
    if (!usingInjectedTransport) {
      transport.close();
    }
  }

  return { adminSent, customerSent, errors };
}
