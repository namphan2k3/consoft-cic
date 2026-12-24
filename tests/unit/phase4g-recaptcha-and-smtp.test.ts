import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Transporter } from "nodemailer";
import { verifyRecaptchaToken } from "@/lib/lead-notifications";
import {
  buildAdminLeadEmail,
  buildCustomerAutoReplyEmail,
  escapeHtml,
  parseRecipients,
  sendLeadEmails,
} from "@/lib/lead-mailer";
import { resetRateLimitStoreForTest } from "@/lib/rate-limit";
import { POST as submitLeadPost } from "@/app/api/leads/route";
import type { Lead } from "@/features/leads/schema";
import type { SiteSettings } from "@/features/settings/schema";

const SAMPLE_SETTINGS: SiteSettings = {
  siteName: "Công ty Cổ phần Công nghệ và Tư vấn CIC",
  siteNameEn: "CIC Technology and Consultancy JSC",
  seoTitle: "",
  seoTitleEn: "",
  seoDescription: "",
  seoDescriptionEn: "",
  seoKeywords: "",
  seoKeywordsEn: "",
  hotline: "085 000 0000",
  hotlineSecondary: "",
  telephone: "+84 24 0000 0000",
  email: "info@example.com",
  leadNotificationEmail: "sales@example.com, admin@example.com; sales@example.com",
  facebookUrl: "",
  youtubeUrl: "",
  zaloUrl: "",
  hnOffice: {
    title: "Trụ sở HN",
    titleEn: "HN HQ",
    address: "235 Nguyễn Trãi, Hà Nội",
    addressEn: "235 Nguyen Trai, Hanoi",
    telephone: "+84 24 0000 0000",
    hotline: "085 000 0000",
    fax: "",
    email: "info@example.com",
  },
  hcmOffice: {
    title: "Chi nhánh HCM",
    titleEn: "HCM Branch",
    address: "36 Nguyễn Huy Lượng, TP.HCM",
    addressEn: "36 Nguyen Huy Luong, HCMC",
    telephone: "+84 28 0000 0000",
    hotline: "",
    fax: "",
    email: "hcm@example.com",
  },
};

const SAMPLE_LEAD: Lead = {
  id: "lead-test-1",
  legacyId: null,
  leadType: "pricing",
  fullName: "Nguyễn <script>alert(1)</script> A",
  company: "Công ty ABC",
  email: "customer@example.org",
  phone: "0912345678",
  address: "Hà Nội",
  subject: "Yêu cầu báo giá - SAP2000",
  message: "Cần báo giá <b>10 license</b>",
  sourcePage: "/san-pham/ket-cau/sap2000",
  status: "new",
  createdAt: "2026-12-24T01:00:00.000Z",
};

describe("Phase 4G: Google reCAPTCHA v2 & SMTP Lead Notifications", () => {
  const originalSecret = process.env.RECAPTCHA_SECRET_KEY;

  beforeEach(() => {
    resetRateLimitStoreForTest();
    delete process.env.RECAPTCHA_SECRET_KEY;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    if (originalSecret === undefined) {
      delete process.env.RECAPTCHA_SECRET_KEY;
    } else {
      process.env.RECAPTCHA_SECRET_KEY = originalSecret;
    }
  });

  describe("verifyRecaptchaToken", () => {
    it("skips verification when secret is unset", async () => {
      const res = await verifyRecaptchaToken(undefined, "127.0.0.1", "");
      expect(res).toEqual({ ok: true, skipped: true });
    });

    it("rejects empty token when secret is set", async () => {
      process.env.RECAPTCHA_SECRET_KEY = "test-secret";
      const res = await verifyRecaptchaToken("   ", "127.0.0.1");
      expect(res.ok).toBe(false);
      expect(res.error).toContain("Captcha");
    });

    it("accepts token when Google siteverify returns success=true", async () => {
      const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
        new Response(JSON.stringify({ success: true }), { status: 200 }),
      );
      const res = await verifyRecaptchaToken("valid-token", "203.0.113.10", "test-secret");
      expect(res).toEqual({ ok: true });
      expect(fetchSpy).toHaveBeenCalledWith(
        "https://www.google.com/recaptcha/api/siteverify",
        expect.objectContaining({ method: "POST" }),
      );
    });

    it("rejects token when Google siteverify returns success=false", async () => {
      vi.spyOn(globalThis, "fetch").mockResolvedValue(
        new Response(JSON.stringify({ success: false }), { status: 200 }),
      );
      const res = await verifyRecaptchaToken("bad-token", "127.0.0.1", "test-secret");
      expect(res.ok).toBe(false);
    });

    it("fails closed when Google siteverify fetch throws", async () => {
      vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("network down"));
      const res = await verifyRecaptchaToken("any-token", "127.0.0.1", "test-secret");
      expect(res.ok).toBe(false);
    });
  });

  describe("lead-mailer helpers & sendLeadEmails", () => {
    it("escapes HTML and parses deduplicated recipients", () => {
      expect(escapeHtml(`<script>"x"&'y'</script>`)).toBe(
        "&lt;script&gt;&quot;x&quot;&amp;&#39;y&#39;&lt;/script&gt;",
      );
      expect(
        parseRecipients("a@example.com, bad-email; b@example.com, A@example.com"),
      ).toEqual(["a@example.com", "b@example.com"]);
    });

    it("builds safe escaped admin and bilingual customer emails", () => {
      const admin = buildAdminLeadEmail(SAMPLE_LEAD, {
        settings: SAMPLE_SETTINGS,
        siteUrl: "https://consoft.vn",
      });
      expect(admin.html).not.toContain("<script>");
      expect(admin.html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
      expect(admin.html).toContain("&lt;b&gt;10 license&lt;/b&gt;");

      const viReply = buildCustomerAutoReplyEmail(SAMPLE_LEAD, {
        locale: "vi",
        settings: SAMPLE_SETTINGS,
      });
      expect(viReply.subject).toBe("Thông tin phản hồi");
      expect(viReply.html).toContain("Xin chào");

      const enReply = buildCustomerAutoReplyEmail(SAMPLE_LEAD, {
        locale: "en",
        settings: SAMPLE_SETTINGS,
      });
      expect(enReply.subject).toContain("Thank you for contacting");
      expect(enReply.html).toContain("Hi <strong>");
    });

    it("sends both admin and customer emails with mock transport", async () => {
      const sendMail = vi.fn().mockResolvedValue({ messageId: "mock-id" });
      const transport = { sendMail, close: vi.fn() } as unknown as Transporter;

      const result = await sendLeadEmails(SAMPLE_LEAD, {
        locale: "vi",
        settings: SAMPLE_SETTINGS,
        siteUrl: "https://consoft.vn",
        transport,
      });

      expect(result).toEqual({ adminSent: true, customerSent: true, errors: [] });
      expect(sendMail).toHaveBeenCalledTimes(2);
      expect(sendMail.mock.calls[0]?.[0]).toMatchObject({
        to: "sales@example.com, admin@example.com",
        replyTo: "customer@example.org",
      });
      expect(sendMail.mock.calls[1]?.[0]).toMatchObject({
        to: "customer@example.org",
        replyTo: "sales@example.com",
        subject: "Thông tin phản hồi",
      });
    });

    it("records partial error without crashing when one sendMail fails", async () => {
      const sendMail = vi
        .fn()
        .mockRejectedValueOnce(new Error("smtp rejected"))
        .mockResolvedValueOnce({ messageId: "ok" });
      const transport = { sendMail, close: vi.fn() } as unknown as Transporter;

      const result = await sendLeadEmails(SAMPLE_LEAD, {
        locale: "en",
        settings: SAMPLE_SETTINGS,
        transport,
      });

      expect(result.adminSent).toBe(false);
      expect(result.customerSent).toBe(true);
      expect(result.errors).toEqual(["admin:smtp rejected"]);
    });
  });

  describe("POST /api/leads reCAPTCHA enforcement", () => {
    it("returns 403 when RECAPTCHA_SECRET_KEY is set and token is missing", async () => {
      process.env.RECAPTCHA_SECRET_KEY = "test-secret";
      const req = new Request("http://localhost:3030/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-real-ip": "198.51.100.1" },
        body: JSON.stringify({
          leadType: "contact",
          fullName: "Test User",
          email: "user@example.com",
          message: "Hello",
        }),
      });
      const res = await submitLeadPost(req);
      expect(res.status).toBe(403);
      const json = (await res.json()) as { ok: boolean; error?: string };
      expect(json.ok).toBe(false);
    });

    it("returns 201 when RECAPTCHA_SECRET_KEY is set and siteverify succeeds", async () => {
      process.env.RECAPTCHA_SECRET_KEY = "test-secret";
      vi.spyOn(globalThis, "fetch").mockResolvedValue(
        new Response(JSON.stringify({ success: true }), { status: 200 }),
      );
      const req = new Request("http://localhost:3030/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-real-ip": "198.51.100.2" },
        body: JSON.stringify({
          leadType: "contact",
          fullName: "Test User",
          email: "user@example.com",
          message: "Hello",
          recaptchaToken: "valid-token",
          locale: "vi",
        }),
      });
      const res = await submitLeadPost(req);
      expect(res.status).toBe(201);
      const json = (await res.json()) as { ok: boolean; id?: string };
      expect(json.ok).toBe(true);
      expect(json.id).toBeTruthy();
    });
  });
});
