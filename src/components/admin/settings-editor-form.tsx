"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { SiteSettings } from "@/features/settings/schema";
import { AdminBilingualTabs } from "./admin-bilingual-tabs";
import { AdminPageHeader } from "./admin-page-header";
import {
  SettingsIntegrationsCard,
  type SettingsIntegrationStatus,
} from "./settings-integrations-card";
import { useAdminToast } from "./admin-toast";

const FORM_ID = "admin-settings-form";

function OfficeFields({
  heading,
  lang,
  office,
  onChange,
}: {
  heading: string;
  lang: "vi" | "en";
  office: SiteSettings["hnOffice"];
  onChange: (next: SiteSettings["hnOffice"]) => void;
}) {
  return (
    <section className="space-y-4 border border-line bg-white p-5">
      <h2 className="border-b border-line pb-2.5 text-[15px] font-bold text-brand-navy">
        {heading}
      </h2>
      <div>
        <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
          {lang === "vi" ? "Tên đơn vị" : "Tên đơn vị (English)"}
        </label>
        <input
          type="text"
          value={lang === "vi" ? office.title : office.titleEn}
          onChange={(e) =>
            onChange(
              lang === "vi"
                ? { ...office, title: e.target.value }
                : { ...office, titleEn: e.target.value },
            )
          }
          className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
        />
      </div>
      <div>
        <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
          {lang === "vi" ? "Địa chỉ" : "Địa chỉ (English)"}
        </label>
        <input
          type="text"
          value={lang === "vi" ? office.address : office.addressEn}
          onChange={(e) =>
            onChange(
              lang === "vi"
                ? { ...office, address: e.target.value }
                : { ...office, addressEn: e.target.value },
            )
          }
          className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">Điện thoại</label>
          <input
            type="text"
            value={office.telephone}
            onChange={(e) => onChange({ ...office, telephone: e.target.value })}
            className="h-9 w-full border border-line-input bg-white px-3 text-[13px]"
          />
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">Hotline</label>
          <input
            type="text"
            value={office.hotline}
            onChange={(e) => onChange({ ...office, hotline: e.target.value })}
            className="h-9 w-full border border-line-input bg-white px-3 text-[13px]"
          />
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">Fax</label>
          <input
            type="text"
            value={office.fax}
            onChange={(e) => onChange({ ...office, fax: e.target.value })}
            className="h-9 w-full border border-line-input bg-white px-3 text-[13px]"
          />
        </div>
        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">Email</label>
          <input
            type="email"
            value={office.email}
            onChange={(e) => onChange({ ...office, email: e.target.value })}
            className="h-9 w-full border border-line-input bg-white px-3 text-[13px]"
          />
        </div>
      </div>
    </section>
  );
}

export function SettingsEditorForm({
  initialSettings,
  integrationStatus,
}: {
  initialSettings: SiteSettings;
  integrationStatus: SettingsIntegrationStatus;
}) {
  const router = useRouter();
  const { showToast } = useAdminToast();
  const [lang, setLang] = useState<"vi" | "en">("vi");
  const [data, setData] = useState<SiteSettings>(initialSettings);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json()) as { ok?: boolean; item?: SiteSettings; error?: string };
      if (!res.ok || !json.ok || !json.item) {
        showToast(json.error ?? "Không thể lưu cài đặt.", "error");
        return;
      }
      setData(json.item);
      showToast("Đã lưu cài đặt chung của website.");
      router.refresh();
    } catch {
      showToast("Lỗi kết nối máy chủ.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Cài đặt chung"
        description="Thông tin công ty, liên hệ cuối trang, mạng xã hội và mô tả mặc định hiển thị trên Google."
        actions={
          <button
            type="submit"
            form={FORM_ID}
            disabled={busy}
            className="btn-cic min-h-[40px] px-5 py-2 text-[13.5px] disabled:opacity-50"
          >
            {busy ? "Đang lưu..." : "Lưu cài đặt"}
          </button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-white px-4 py-3">
        <span className="text-[12.5px] font-semibold text-ink-muted">
          Ngôn ngữ nội dung đang chỉnh sửa
        </span>
        <AdminBilingualTabs
          value={lang}
          onChange={setLang}
          hasEnContent={Boolean(data.siteNameEn.trim() || data.seoTitleEn.trim())}
        />
      </div>

      <form id={FORM_ID} onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
        <section className="space-y-4 border border-line bg-white p-5">
          <h2 className="border-b border-line pb-2.5 text-[15px] font-bold text-brand-navy">
            Thông tin website &amp; Google mặc định
          </h2>
          <div>
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              {lang === "vi" ? "Tên website *" : "Tên website (English)"}
            </label>
            <input
              type="text"
              required={lang === "vi"}
              value={lang === "vi" ? data.siteName : data.siteNameEn}
              onChange={(e) =>
                setData((prev) =>
                  lang === "vi"
                    ? { ...prev, siteName: e.target.value }
                    : { ...prev, siteNameEn: e.target.value },
                )
              }
              className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              {lang === "vi" ? "Tiêu đề Google mặc định" : "Tiêu đề Google mặc định (English)"}
            </label>
            <input
              type="text"
              value={lang === "vi" ? data.seoTitle : data.seoTitleEn}
              onChange={(e) =>
                setData((prev) =>
                  lang === "vi"
                    ? { ...prev, seoTitle: e.target.value }
                    : { ...prev, seoTitleEn: e.target.value },
                )
              }
              className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              {lang === "vi" ? "Mô tả ngắn trên Google" : "Mô tả ngắn trên Google (English)"}
            </label>
            <textarea
              rows={2}
              value={lang === "vi" ? data.seoDescription : data.seoDescriptionEn}
              onChange={(e) =>
                setData((prev) =>
                  lang === "vi"
                    ? { ...prev, seoDescription: e.target.value }
                    : { ...prev, seoDescriptionEn: e.target.value },
                )
              }
              className="w-full border border-line-input bg-white p-2.5 text-[13px] focus:border-brand-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              {lang === "vi" ? "Từ khóa tìm kiếm" : "Từ khóa tìm kiếm (English)"}
            </label>
            <input
              type="text"
              value={lang === "vi" ? data.seoKeywords : data.seoKeywordsEn}
              onChange={(e) =>
                setData((prev) =>
                  lang === "vi"
                    ? { ...prev, seoKeywords: e.target.value }
                    : { ...prev, seoKeywordsEn: e.target.value },
                )
              }
              className="h-9 w-full border border-line-input bg-white px-3 text-[13px]"
            />
          </div>
        </section>

        <section className="space-y-4 border border-line bg-white p-5">
          <h2 className="border-b border-line pb-2.5 text-[15px] font-bold text-brand-navy">
            Hotline &amp; Mạng xã hội
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">Hotline chính</label>
              <input
                type="text"
                value={data.hotline}
                onChange={(e) => setData((p) => ({ ...p, hotline: e.target.value }))}
                className="h-9 w-full border border-line-input bg-white px-3 text-[13px]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">Hotline phụ</label>
              <input
                type="text"
                value={data.hotlineSecondary}
                onChange={(e) => setData((p) => ({ ...p, hotlineSecondary: e.target.value }))}
                className="h-9 w-full border border-line-input bg-white px-3 text-[13px]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">Điện thoại bàn</label>
              <input
                type="text"
                value={data.telephone}
                onChange={(e) => setData((p) => ({ ...p, telephone: e.target.value }))}
                className="h-9 w-full border border-line-input bg-white px-3 text-[13px]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">Email chung</label>
              <input
                type="email"
                value={data.email}
                onChange={(e) => setData((p) => ({ ...p, email: e.target.value }))}
                className="h-9 w-full border border-line-input bg-white px-3 text-[13px]"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">Facebook</label>
              <input
                type="text"
                value={data.facebookUrl}
                onChange={(e) => setData((p) => ({ ...p, facebookUrl: e.target.value }))}
                placeholder="https://facebook.com/..."
                className="h-9 w-full border border-line-input bg-white px-3 text-[13px]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">YouTube</label>
              <input
                type="text"
                value={data.youtubeUrl}
                onChange={(e) => setData((p) => ({ ...p, youtubeUrl: e.target.value }))}
                placeholder="https://youtube.com/..."
                className="h-9 w-full border border-line-input bg-white px-3 text-[13px]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">Zalo</label>
              <input
                type="text"
                value={data.zaloUrl}
                onChange={(e) => setData((p) => ({ ...p, zaloUrl: e.target.value }))}
                placeholder="https://zalo.me/..."
                className="h-9 w-full border border-line-input bg-white px-3 text-[13px]"
              />
            </div>
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-2">
          <OfficeFields
            heading="Trụ sở Hà Nội"
            lang={lang}
            office={data.hnOffice}
            onChange={(hnOffice) => setData((p) => ({ ...p, hnOffice }))}
          />
          <OfficeFields
            heading="Chi nhánh TP. Hồ Chí Minh"
            lang={lang}
            office={data.hcmOffice}
            onChange={(hcmOffice) => setData((p) => ({ ...p, hcmOffice }))}
          />
        </div>

        <SettingsIntegrationsCard
          status={integrationStatus}
          leadNotificationEmail={data.leadNotificationEmail}
          onLeadNotificationEmailChange={(leadNotificationEmail) =>
            setData((p) => ({ ...p, leadNotificationEmail }))
          }
        />
      </form>
    </div>
  );
}
