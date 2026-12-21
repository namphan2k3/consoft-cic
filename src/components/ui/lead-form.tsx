"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Download, Loader2, Send } from "lucide-react";
import { getUiText } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

interface LeadFormProps {
  locale: Locale;
  leadType: "contact" | "trial" | "pricing";
  defaultSoftware?: string;
  sourcePage?: string;
}

export function LeadForm({
  locale,
  leadType,
  defaultSoftware = "",
  sourcePage = "",
}: LeadFormProps) {
  const t = getUiText(locale);
  const [fullName, setFullName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [software, setSoftware] = useState(defaultSoftware);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    const subject =
      leadType === "trial"
        ? `Đăng ký dùng thử - ${software}`
        : leadType === "pricing"
          ? `Yêu cầu báo giá - ${software}`
          : "Thông tin liên hệ";

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadType,
          fullName,
          company,
          email,
          phone,
          address,
          subject,
          message,
          sourcePage,
          website,
        }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Không thể gửi yêu cầu. Vui lòng kiểm tra lại thông tin.",
        });
      } else {
        setFeedback({ type: "success", text: t.form.success });
        setFullName("");
        setCompany("");
        setEmail("");
        setPhone("");
        setAddress("");
        setMessage("");
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Lỗi kết nối. Vui lòng thử lại sau.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const showSoftware = leadType === "trial" || leadType === "pricing";
  const showMessage = leadType === "contact" || leadType === "pricing";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Hidden honeypot field */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {leadType === "trial" && (
        <p className="text-body-sub text-ink-body">{t.form.trialHint}</p>
      )}

      {feedback && (
        <div
          role="status"
          className={`flex items-start gap-2.5 border p-4 text-[14px] ${
            feedback.type === "success"
              ? "border-brand-primary bg-brand-primary-light text-brand-navy"
              : "border-brand-primary-active bg-surface-soft text-brand-primary-active"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-[13px] font-bold text-brand-navy">
            {t.form.fullName} *
          </span>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="h-11 w-full rounded-none border border-line-input bg-white px-3 text-[14px] text-ink-primary focus:border-brand-primary focus:outline-none"
          />
        </label>

        {showSoftware && (
          <label className="block">
            <span className="mb-1 block text-[13px] font-bold text-brand-navy">
              {t.form.company}
            </span>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="h-11 w-full rounded-none border border-line-input bg-white px-3 text-[14px] text-ink-primary focus:border-brand-primary focus:outline-none"
            />
          </label>
        )}

        <label className="block">
          <span className="mb-1 block text-[13px] font-bold text-brand-navy">
            {t.form.email} *
          </span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-11 w-full rounded-none border border-line-input bg-white px-3 text-[14px] text-ink-primary focus:border-brand-primary focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-[13px] font-bold text-brand-navy">
            {t.form.phone}
          </span>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="h-11 w-full rounded-none border border-line-input bg-white px-3 text-[14px] text-ink-primary focus:border-brand-primary focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-[13px] font-bold text-brand-navy">
            {t.form.address}
          </span>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="h-11 w-full rounded-none border border-line-input bg-white px-3 text-[14px] text-ink-primary focus:border-brand-primary focus:outline-none"
          />
        </label>

        {showSoftware && (
          <label className="block">
            <span className="mb-1 block text-[13px] font-bold text-brand-navy">
              {t.form.software}
            </span>
            <input
              type="text"
              value={software}
              onChange={(e) => setSoftware(e.target.value)}
              className="h-11 w-full rounded-none border border-line-input bg-surface-soft px-3 text-[14px] font-bold text-brand-navy focus:border-brand-primary focus:outline-none"
            />
          </label>
        )}
      </div>

      {showMessage && (
        <label className="block">
          <span className="mb-1 block text-[13px] font-bold text-brand-navy">
            {t.form.message}
          </span>
          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-none border border-line-input bg-white p-3 text-[14px] text-ink-primary focus:border-brand-primary focus:outline-none"
          />
        </label>
      )}

      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="btn-cic inline-flex items-center gap-2 disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : leadType === "trial" ? (
            <Download className="h-4 w-4" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          <span>{leadType === "trial" ? t.form.download : t.form.send}</span>
        </button>
      </div>
    </form>
  );
}
