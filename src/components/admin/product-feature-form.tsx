"use client";

import { useState, type FormEvent } from "react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import type { ProductFeature, ProductSubTab } from "@/features/products/schema";
import { toVietnameseSlug } from "@/lib/slug";
import { AdminBilingualTabs } from "./admin-bilingual-tabs";
import { AdminImageField } from "./admin-image-field";
import { RichTextEditor } from "./rich-text-editor";

interface ProductFeatureFormProps {
  productId: string;
  editing: ProductFeature | null;
  onCancel: () => void;
  onSaved: (feature: ProductFeature, isEdit: boolean) => void;
  onError: (msg: string) => void;
}

export function ProductFeatureForm({
  productId,
  editing,
  onCancel,
  onSaved,
  onError,
}: ProductFeatureFormProps) {
  const isEdit = Boolean(editing);
  const [lang, setLang] = useState<"vi" | "en">("vi");
  const [title, setTitle] = useState(editing?.title ?? "");
  const [titleEn, setTitleEn] = useState(editing?.enData.title ?? "");
  const [slug, setSlug] = useState(editing?.slug ?? "");
  const [iconUrl, setIconUrl] = useState(editing?.iconUrl ?? "");
  const [contentHtml, setContentHtml] = useState(editing?.contentHtml ?? "");
  const [contentHtmlEn, setContentHtmlEn] = useState(editing?.enData.contentHtml ?? "");
  const [subTabs, setSubTabs] = useState<ProductSubTab[]>(editing?.subTabs ?? []);
  const [sortOrder, setSortOrder] = useState(editing?.sortOrder ?? 100);
  const [status, setStatus] = useState<"published" | "draft">(editing?.status ?? "published");
  const [busy, setBusy] = useState(false);

  const addSubTab = () => {
    setSubTabs((prev) => [
      ...prev,
      { title: "", imageUrl: "", caption: "", titleEn: "", captionEn: "" },
    ]);
  };

  const updateSubTab = (idx: number, patch: Partial<ProductSubTab>) => {
    setSubTabs((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const removeSubTab = (idx: number) => {
    setSubTabs((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const url = editing
        ? `/api/admin/products/${productId}/features/${editing.id}`
        : `/api/admin/products/${productId}/features`;
      const payload = {
        title,
        slug: slug || toVietnameseSlug(title),
        iconUrl,
        contentHtml,
        subTabs,
        sortOrder: Number(sortOrder) || 0,
        status,
        enData: { title: titleEn, contentHtml: contentHtmlEn },
      };
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok?: boolean; item?: ProductFeature; error?: string };
      if (!res.ok || !json.ok || !json.item) {
        onError(json.error ?? "Không thể lưu mục tính năng.");
        setBusy(false);
        return;
      }
      onSaved(json.item, isEdit);
    } catch {
      onError("Lỗi kết nối máy chủ.");
      setBusy(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand-navy hover:text-brand-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại danh sách tính năng</span>
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <AdminBilingualTabs
            value={lang}
            onChange={setLang}
            hasEnContent={Boolean(titleEn.trim() || contentHtmlEn.trim())}
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as "published" | "draft")}
            className="h-9 appearance-auto border border-line-input bg-white px-2.5 text-[12.5px] font-semibold text-brand-navy"
          >
            <option value="published">Đang hiển thị</option>
            <option value="draft">Đang ẩn</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            {lang === "vi" ? "Tiêu đề tính năng *" : "Tiêu đề tính năng (English)"}
          </label>
          <input
            type="text"
            required={lang === "vi"}
            value={lang === "vi" ? title : titleEn}
            onChange={(e) => {
              if (lang === "vi") {
                setTitle(e.target.value);
                if (!isEdit) setSlug(toVietnameseSlug(e.target.value));
              } else {
                setTitleEn(e.target.value);
              }
            }}
            placeholder={lang === "vi" ? "VD: Mô hình hóa kết cấu" : "e.g. Structural Modeling"}
            className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
          />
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
            className="h-9 w-full border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
          />
        </div>
      </div>

      <AdminImageField
        label="Biểu tượng nhỏ (tùy chọn)"
        value={iconUrl}
        onChange={setIconUrl}
        folder="features"
        onUploadError={onError}
      />

      <div>
        <label className="mb-1.5 block text-[12.5px] font-bold text-brand-navy">
          {lang === "vi" ? "Nội dung mô tả tính năng" : "Nội dung mô tả tính năng (English)"}
        </label>
        <RichTextEditor
          editorId={`feature-content-${lang}`}
          label={lang === "vi" ? "Nội dung tính năng" : "Nội dung tính năng tiếng Anh"}
          value={lang === "vi" ? contentHtml : contentHtmlEn}
          onChange={(html) =>
            lang === "vi" ? setContentHtml(html) : setContentHtmlEn(html)
          }
          minHeight={200}
        />
      </div>

      {/* Sub-tabs (Ảnh minh họa phụ) */}
      <div className="space-y-3 border-t border-line pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-[13.5px] font-bold text-brand-navy">
              Ảnh minh họa phụ (các tab ảnh nhỏ)
            </h4>
            <p className="text-[12px] text-ink-muted">
              Cho phép gắn nhiều ảnh kèm tiêu đề và chú thích dưới nội dung tính năng.
            </p>
          </div>
          <button
            type="button"
            onClick={addSubTab}
            className="inline-flex h-8 items-center gap-1 border border-line-input bg-white px-2.5 text-[12px] font-semibold text-brand-navy hover:border-brand-primary hover:text-brand-primary"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Thêm ảnh phụ</span>
          </button>
        </div>

        {subTabs.map((sub, idx) => (
          <div key={idx} className="space-y-2.5 border border-line bg-surface-soft p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-bold text-brand-navy">
                Ảnh minh họa #{idx + 1}
              </span>
              <button
                type="button"
                onClick={() => removeSubTab(idx)}
                className="inline-flex h-7 items-center gap-1 border border-line bg-white px-2 text-[11.5px] font-semibold text-red-600 hover:border-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Xóa</span>
              </button>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                value={lang === "vi" ? sub.title : sub.titleEn}
                onChange={(e) =>
                  updateSubTab(
                    idx,
                    lang === "vi" ? { title: e.target.value } : { titleEn: e.target.value },
                  )
                }
                placeholder={lang === "vi" ? "Tiêu đề tab ảnh" : "Tiêu đề tab ảnh (English)"}
                className="h-9 border border-line-input bg-white px-2.5 text-[13px] focus:border-brand-primary focus:outline-none"
              />
              <input
                type="text"
                value={sub.imageUrl}
                onChange={(e) => updateSubTab(idx, { imageUrl: e.target.value })}
                placeholder="Đường dẫn ảnh (/uploads/...)"
                className="h-9 border border-line-input bg-white px-2.5 text-[13px] focus:border-brand-primary focus:outline-none"
              />
              <input
                type="text"
                value={lang === "vi" ? sub.caption : sub.captionEn}
                onChange={(e) =>
                  updateSubTab(
                    idx,
                    lang === "vi" ? { caption: e.target.value } : { captionEn: e.target.value },
                  )
                }
                placeholder={lang === "vi" ? "Chú thích dưới ảnh" : "Chú thích dưới ảnh (English)"}
                className="h-9 border border-line-input bg-white px-2.5 text-[13px] focus:border-brand-primary focus:outline-none sm:col-span-2"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap justify-end gap-2.5 border-t border-line pt-4">
        <button
          type="button"
          disabled={busy}
          onClick={onCancel}
          className="h-10 border border-line-input bg-white px-4 text-[13.5px] font-semibold text-brand-navy"
        >
          Hủy bỏ
        </button>
        <button
          type="submit"
          disabled={busy}
          className="btn-cic min-h-[40px] px-5 py-2 disabled:opacity-50"
        >
          {busy ? "Đang lưu..." : isEdit ? "Lưu mục tính năng" : "Thêm mục tính năng"}
        </button>
      </div>
    </form>
  );
}
