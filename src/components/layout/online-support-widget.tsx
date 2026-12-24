"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Mail,
  MessageSquare,
  PhoneCall,
  Send,
  X,
} from "lucide-react";
import { ZaloIcon } from "@/components/ui/brand-icons";
import { RecaptchaWidget } from "@/components/ui/recaptcha-widget";
import type { Locale } from "@/lib/types";

interface OnlineSupportWidgetProps {
  locale: Locale;
  hotline: string;
  hotlineHref: string;
  email: string;
  zaloUrl: string;
}

/**
 * Safe native replacement for `consoft.vn`'s bottom-right PureChat bar
 * ("Hỗ trợ trực tuyến" + 3 quick action icons: Chat, Email, Phone).
 */
export function OnlineSupportWidget({
  locale,
  hotline,
  hotlineHref,
  email,
  zaloUrl,
}: OnlineSupportWidgetProps) {
  const isEn = locale === "en";
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const recaptchaSiteKey = (process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ?? "").trim();

  useEffect(() => {
    const onFloatingOpen = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail !== "support") setOpen(false);
    };
    window.addEventListener("cic:floating-open", onFloatingOpen);
    return () => window.removeEventListener("cic:floating-open", onFloatingOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const handleOpen = () => {
    window.dispatchEvent(new CustomEvent("cic:floating-open", { detail: "support" }));
    setOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (recaptchaSiteKey && !captchaToken) {
      setFeedback({
        type: "error",
        text: isEn
          ? "Please complete the Captcha verification before submitting."
          : "Vui lòng tick vào ô xác nhận Captcha trước khi gửi.",
      });
      return;
    }
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadType: "contact",
          fullName,
          email: contactEmail,
          phone,
          subject: isEn ? "Online support inquiry" : "Tin nhắn hỗ trợ trực tuyến",
          message,
          sourcePage: "widget:online-support",
          website,
          recaptchaToken: captchaToken,
          locale,
        }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setFeedback({
          type: "error",
          text:
            data.error ||
            (isEn
              ? "Unable to send message. Please check your details."
              : "Không thể gửi tin nhắn. Vui lòng kiểm tra lại."),
        });
      } else {
        setFeedback({
          type: "success",
          text: isEn
            ? "Thank you! CIC specialists will reply shortly."
            : "Cảm ơn bạn! Chuyên viên CIC sẽ phản hồi sớm nhất.",
        });
        setFullName("");
        setContactEmail("");
        setPhone("");
        setMessage("");
      }
      if (recaptchaSiteKey) {
        setCaptchaResetKey((k) => k + 1);
        setCaptchaToken("");
      }
    } catch {
      setFeedback({
        type: "error",
        text: isEn ? "Connection error." : "Lỗi kết nối. Vui lòng thử lại.",
      });
      if (recaptchaSiteKey) {
        setCaptchaResetKey((k) => k + 1);
        setCaptchaToken("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) {
    return (
      <div className="fixed bottom-0 right-3 z-40 flex items-stretch overflow-hidden rounded-t-md border border-b-0 border-brand-primary-hover bg-brand-primary text-white shadow-card sm:right-6">
        <button
          type="button"
          onClick={handleOpen}
          aria-expanded={false}
          className="flex items-center gap-2 px-3.5 py-2 text-[13px] font-bold transition-colors hover:bg-brand-primary-hover"
        >
          <span className="h-2 w-2 rounded-full bg-emerald-300" aria-hidden="true" />
          <span className="whitespace-nowrap">
            {isEn ? "Online Support" : "Hỗ trợ trực tuyến"}
          </span>
        </button>
        <div className="flex items-stretch divide-x divide-white/25 border-l border-white/25">
          <button
            type="button"
            onClick={handleOpen}
            aria-label={isEn ? "Open support chat" : "Mở khung hỗ trợ trực tuyến"}
            title={isEn ? "Chat with CIC" : "Nhắn tin hỗ trợ"}
            className="flex w-9 items-center justify-center transition-colors hover:bg-brand-primary-hover"
          >
            <MessageSquare className="h-4 w-4" />
          </button>
          <a
            href={`mailto:${email}`}
            aria-label={isEn ? "Email CIC" : "Gửi email cho CIC"}
            title={email}
            className="flex w-9 items-center justify-center transition-colors hover:bg-brand-primary-hover"
          >
            <Mail className="h-4 w-4" />
          </a>
          <a
            href={hotlineHref}
            aria-label={isEn ? `Call ${hotline}` : `Gọi ${hotline}`}
            title={hotline}
            className="flex w-9 items-center justify-center transition-colors hover:bg-brand-primary-hover"
          >
            <PhoneCall className="h-4 w-4" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label={isEn ? "Online Support" : "Hỗ trợ trực tuyến"}
      className="animate-fade-in fixed bottom-0 right-3 z-[46] max-h-[calc(100vh-80px)] w-[calc(100vw-24px)] max-w-[330px] overflow-y-auto rounded-t-md border border-b-0 border-t-[3px] border-line border-t-brand-primary bg-white shadow-2xl sm:right-6"
    >
      <div className="flex items-center justify-between bg-brand-primary px-4 py-2.5 text-white">
        <span className="inline-flex items-center gap-2 text-[13.5px] font-bold">
          <MessageSquare className="h-4 w-4 text-white" />
          <span>{isEn ? "Online Support" : "Hỗ trợ trực tuyến"}</span>
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={isEn ? "Minimize support" : "Thu gọn hỗ trợ"}
            className="p-1 text-white/80 hover:text-white"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={isEn ? "Close support" : "Đóng hỗ trợ"}
            className="p-1 text-white/80 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-b border-line bg-surface-soft px-3 py-2 text-[12px]">
        <a
          href={hotlineHref}
          className="inline-flex items-center gap-1.5 font-bold text-brand-primary hover:underline"
        >
          <PhoneCall className="h-3.5 w-3.5" />
          <span>{hotline}</span>
        </a>
        <div className="flex items-center gap-1.5">
          {zaloUrl && (
            <a
              href={zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat Zalo CIC"
              title="Zalo"
              className="inline-flex transition-transform hover:scale-105"
            >
              <ZaloIcon className="h-6 w-6" />
            </a>
          )}
          <a
            href={`mailto:${email}`}
            aria-label={isEn ? "Email CIC" : "Email CIC"}
            title={email}
            className="flex h-6 w-6 items-center justify-center bg-white text-brand-navy ring-1 ring-line transition-colors hover:bg-brand-primary hover:text-white"
          >
            <Mail className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2.5 p-3.5 text-[13px]">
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

        {feedback && (
          <div
            role="status"
            className={`flex items-start gap-2 border p-2.5 text-[12px] ${
              feedback.type === "success"
                ? "border-brand-primary bg-brand-primary-light text-brand-navy"
                : "border-brand-primary-active bg-surface-soft text-brand-primary-active"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <input
          type="text"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder={isEn ? "Full name *" : "Họ và tên *"}
          className="h-9 w-full border border-line-input px-2.5 focus:border-brand-primary focus:outline-none"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            type="email"
            required
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="Email *"
            className="h-9 w-full border border-line-input px-2.5 focus:border-brand-primary focus:outline-none"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={isEn ? "Phone" : "Số điện thoại"}
            className="h-9 w-full border border-line-input px-2.5 focus:border-brand-primary focus:outline-none"
          />
        </div>
        <textarea
          rows={3}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            isEn ? "How can we help you? *" : "Nhập nội dung cần hỗ trợ... *"
          }
          className="w-full border border-line-input p-2.5 focus:border-brand-primary focus:outline-none"
        />
        <div className="flex justify-center">
          <RecaptchaWidget
            locale={locale}
            compact
            resetKey={captchaResetKey}
            onTokenChange={setCaptchaToken}
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-9 w-full items-center justify-center gap-2 bg-brand-primary text-[13px] font-bold text-white transition-colors hover:bg-brand-primary-hover disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-3.5 w-3.5" />
          )}
          <span>{isEn ? "Send message" : "Gửi tin nhắn"}</span>
        </button>
      </form>
    </div>
  );
}
