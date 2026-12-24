"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, MailCheck, ShieldCheck, XCircle } from "lucide-react";
import { useAdminToast } from "./admin-toast";

export interface SettingsIntegrationStatus {
  smtpConfigured: boolean;
  smtpHost: string;
  smtpFrom: string;
  recaptchaConfigured: boolean;
}

export function SettingsIntegrationsCard({
  status,
  leadNotificationEmail,
  onLeadNotificationEmailChange,
}: {
  status: SettingsIntegrationStatus;
  leadNotificationEmail: string;
  onLeadNotificationEmailChange: (value: string) => void;
}) {
  const { showToast } = useAdminToast();
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; text: string } | null>(null);

  const handleTestSmtp = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/admin/settings/test-email", { method: "POST" });
      const json = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok || !json.ok) {
        const msg = json.error ?? "Không thể xác thực kết nối SMTP.";
        setTestResult({ ok: false, text: msg });
        showToast(msg, "error");
        return;
      }
      const msg = json.message ?? "Kết nối máy chủ gửi email (SMTP) hoạt động bình thường.";
      setTestResult({ ok: true, text: msg });
      showToast(msg);
    } catch {
      const msg = "Lỗi kết nối máy chủ khi kiểm tra SMTP.";
      setTestResult({ ok: false, text: msg });
      showToast(msg, "error");
    } finally {
      setTesting(false);
    }
  };

  return (
    <section className="space-y-4 border border-line bg-white p-5">
      <h2 className="border-b border-line pb-2.5 text-[15px] font-bold text-brand-navy">
        Thông báo Email &amp; Chống Spam (reCAPTCHA)
      </h2>

      <div>
        <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
          Email nhận thông báo yêu cầu (Liên hệ / Dùng thử / Báo giá)
        </label>
        <input
          type="text"
          value={leadNotificationEmail}
          onChange={(e) => onLeadNotificationEmailChange(e.target.value)}
          placeholder="Có thể nhập nhiều email, cách nhau bằng dấu phẩy"
          className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
        />
        <p className="mt-1 text-[12px] text-ink-muted">
          Khi khách gửi biểu mẫu trên website, hệ thống sẽ gửi thông báo về địa chỉ này và đồng thời gửi thư tự động xác nhận cho khách.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col justify-between gap-3 border border-line bg-surface-soft p-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-brand-navy">
                <MailCheck className="h-4 w-4 text-brand-primary" />
                <span>Máy chủ gửi email (SMTP)</span>
              </span>
              {status.smtpConfigured ? (
                <span className="inline-flex items-center gap-1 border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11.5px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Đã cấu hình</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11.5px] font-semibold text-amber-800">
                  <XCircle className="h-3.5 w-3.5" />
                  <span>Chưa cấu hình</span>
                </span>
              )}
            </div>
            <p className="text-[12.5px] text-ink-body">
              {status.smtpConfigured
                ? `Máy chủ: ${status.smtpHost} · Gửi từ: ${status.smtpFrom}`
                : "Chưa khai báo thông số tài khoản SMTP trong cấu hình bảo mật máy chủ."}
            </p>
          </div>
          <div className="space-y-2">
            <button
              type="button"
              disabled={!status.smtpConfigured || testing}
              onClick={() => void handleTestSmtp()}
              className="inline-flex min-h-[34px] items-center gap-1.5 border border-line-input bg-white px-3 text-[12.5px] font-semibold text-brand-navy transition-colors hover:border-brand-primary hover:text-brand-primary disabled:opacity-50"
            >
              {testing && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{testing ? "Đang kiểm tra..." : "Kiểm tra kết nối SMTP"}</span>
            </button>
            {testResult && (
              <p
                className={`text-[12px] ${
                  testResult.ok ? "text-emerald-700" : "text-red-700"
                }`}
              >
                {testResult.text}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 border border-line bg-surface-soft p-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-brand-navy">
                <ShieldCheck className="h-4 w-4 text-brand-primary" />
                <span>Google reCAPTCHA v2</span>
              </span>
              {status.recaptchaConfigured ? (
                <span className="inline-flex items-center gap-1 border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11.5px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Đang bật</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11.5px] font-semibold text-amber-800">
                  <XCircle className="h-3.5 w-3.5" />
                  <span>Chưa cấu hình</span>
                </span>
              )}
            </div>
            <p className="text-[12.5px] text-ink-body">
              {status.recaptchaConfigured
                ? "Đang bảo vệ biểu mẫu Liên hệ, Dùng thử, Báo giá và Hỗ trợ trực tuyến."
                : "Chưa khai báo cặp khóa reCAPTCHA trong cấu hình bảo mật máy chủ."}
            </p>
          </div>
          <p className="text-[11.5px] text-ink-muted">
            Khóa bí mật và mật khẩu được lưu an toàn ở máy chủ, không hiển thị trên giao diện quản trị.
          </p>
        </div>
      </div>
    </section>
  );
}
