"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Banner } from "@/features/banners/schema";
import { AdminBilingualTabs } from "./admin-bilingual-tabs";
import { AdminImageField } from "./admin-image-field";
import { AdminModal } from "./admin-modal";

interface BannerFormModalProps {
  open: boolean;
  editing: Banner | null;
  onClose: () => void;
  onSaved: (item: Banner, isEdit: boolean) => void;
  onError: (msg: string) => void;
}

const FORM_ID = "admin-banner-form";

export function BannerFormModal({
  open,
  editing,
  onClose,
  onSaved,
  onError,
}: BannerFormModalProps) {
  const isEdit = Boolean(editing);
  const [lang, setLang] = useState<"vi" | "en">("vi");
  const [groupKey, setGroupKey] = useState<"hero_slide" | "inner_banner">("hero_slide");
  const [title, setTitle] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [description, setDescription] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [sortOrder, setSortOrder] = useState(100);
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLang("vi");
    if (editing) {
      setGroupKey(editing.groupKey);
      setTitle(editing.title);
      setTitleEn(editing.enData.title);
      setDescription(editing.description);
      setDescriptionEn(editing.enData.description);
      setImageUrl(editing.imageUrl);
      setLinkUrl(editing.linkUrl);
      setSortOrder(editing.sortOrder);
      setStatus(editing.status);
    } else {
      setGroupKey("hero_slide");
      setTitle("");
      setTitleEn("");
      setDescription("");
      setDescriptionEn("");
      setImageUrl("");
      setLinkUrl("");
      setSortOrder(100);
      setStatus("published");
    }
  }, [open, editing]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        groupKey,
        title,
        description,
        imageUrl,
        linkUrl,
        sortOrder: Number(sortOrder) || 0,
        status,
        enData: { title: titleEn, description: descriptionEn },
      };
      const url = editing ? `/api/admin/banners/${editing.id}` : "/api/admin/banners";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok?: boolean; item?: Banner; error?: string };
      if (!res.ok || !json.ok || !json.item) {
        onError(json.error ?? "Không thể lưu banner.");
        setBusy(false);
        return;
      }
      onSaved(json.item, isEdit);
      setBusy(false);
      onClose();
    } catch {
      onError("Lỗi kết nối máy chủ.");
      setBusy(false);
    }
  };

  return (
    <AdminModal
      open={open}
      title={isEdit ? "Sửa banner / slide" : "Thêm banner / slide mới"}
      maxWidthClass="max-w-xl"
      busy={busy}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="h-10 border border-line-input bg-white px-4 text-[13.5px] font-semibold text-brand-navy hover:bg-surface-soft"
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            form={FORM_ID}
            disabled={busy}
            className="btn-cic min-h-[40px] px-5 py-2 text-[13.5px] disabled:opacity-50"
          >
            {busy ? "Đang lưu..." : isEdit ? "Lưu thay đổi" : "Thêm banner"}
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
          <AdminBilingualTabs
            value={lang}
            onChange={setLang}
            hasEnContent={Boolean(titleEn.trim() || descriptionEn.trim())}
          />
          <select
            aria-label="Trạng thái hiển thị"
            value={status}
            onChange={(e) => setStatus(e.target.value as "published" | "draft")}
            className="h-9 appearance-auto border border-line-input bg-white px-2.5 text-[12.5px] font-semibold text-brand-navy"
          >
            <option value="published">Đang hiển thị</option>
            <option value="draft">Đang ẩn</option>
          </select>
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
          <div>
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              Vị trí hiển thị
            </label>
            <select
              value={groupKey}
              onChange={(e) => setGroupKey(e.target.value as "hero_slide" | "inner_banner")}
              className="h-9 w-full appearance-auto border border-line-input bg-white px-3 text-[13px] font-semibold text-brand-navy"
            >
              <option value="hero_slide">Slide trang chủ</option>
              <option value="inner_banner">Banner đầu trang trong</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              Thứ tự
            </label>
            <input
              type="number"
              min={0}
              max={9999}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="h-9 w-full border border-line-input bg-white px-3 text-[13px]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            {lang === "vi" ? "Tiêu đề hiển thị" : "Tiêu đề hiển thị (English)"}
          </label>
          <input
            type="text"
            value={lang === "vi" ? title : titleEn}
            onChange={(e) =>
              lang === "vi" ? setTitle(e.target.value) : setTitleEn(e.target.value)
            }
            placeholder={lang === "vi" ? "VD: Giải pháp BIM & Kết cấu" : "e.g. BIM & Structural Solutions"}
            className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            {lang === "vi" ? "Mô tả ngắn" : "Mô tả ngắn (English)"}
          </label>
          <textarea
            rows={2}
            value={lang === "vi" ? description : descriptionEn}
            onChange={(e) =>
              lang === "vi" ? setDescription(e.target.value) : setDescriptionEn(e.target.value)
            }
            className="w-full border border-line-input bg-white p-2.5 text-[13px] focus:border-brand-primary focus:outline-none"
          />
        </div>

        <AdminImageField
          label="Ảnh banner *"
          value={imageUrl}
          onChange={setImageUrl}
          folder="banners"
          onUploadError={onError}
        />

        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            Liên kết khi bấm vào ảnh (tùy chọn)
          </label>
          <input
            type="text"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="/san-pham hoặc https://..."
            className="h-9 w-full border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
          />
        </div>
      </form>
    </AdminModal>
  );
}
