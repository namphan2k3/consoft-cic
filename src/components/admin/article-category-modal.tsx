"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { ArticleCategory } from "@/features/articles/schema";
import { toVietnameseSlug } from "@/lib/slug";
import { AdminBilingualTabs } from "./admin-bilingual-tabs";
import { AdminModal } from "./admin-modal";

interface ArticleCategoryModalProps {
  open: boolean;
  editing: ArticleCategory | null;
  onClose: () => void;
  onSaved: (item: ArticleCategory, isEdit: boolean) => void;
  onError: (msg: string) => void;
}

const FORM_ID = "admin-article-category-form";

export function ArticleCategoryModal({
  open,
  editing,
  onClose,
  onSaved,
  onError,
}: ArticleCategoryModalProps) {
  const isEdit = Boolean(editing);
  const [lang, setLang] = useState<"vi" | "en">("vi");
  const [name, setName] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [slug, setSlug] = useState("");
  const [isNewsRoot, setIsNewsRoot] = useState(true);
  const [sortOrder, setSortOrder] = useState(100);
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLang("vi");
    if (editing) {
      setName(editing.name);
      setNameEn(editing.enData.name);
      setSlug(editing.slug);
      setIsNewsRoot(editing.isNewsRoot);
      setSortOrder(editing.sortOrder);
      setStatus(editing.status);
    } else {
      setName("");
      setNameEn("");
      setSlug("");
      setIsNewsRoot(true);
      setSortOrder(100);
      setStatus("published");
    }
  }, [open, editing]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        name,
        slug: slug || toVietnameseSlug(name),
        isNewsRoot,
        sortOrder: Number(sortOrder) || 0,
        status,
        enData: {
          name: nameEn,
          seo: editing?.enData.seo ?? { title: "", description: "", keywords: "" },
        },
      };
      const url = editing
        ? `/api/admin/article-categories/${editing.id}`
        : "/api/admin/article-categories";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        item?: ArticleCategory;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.item) {
        onError(json.error ?? "Không thể lưu chuyên mục.");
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
      title={isEdit ? `Sửa chuyên mục: ${editing?.name ?? ""}` : "Thêm chuyên mục mới"}
      maxWidthClass="max-w-lg"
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
            {busy ? "Đang lưu..." : isEdit ? "Lưu thay đổi" : "Tạo chuyên mục"}
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
          <AdminBilingualTabs
            value={lang}
            onChange={setLang}
            hasEnContent={Boolean(nameEn.trim())}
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

        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            {lang === "vi" ? "Tên chuyên mục *" : "Tên chuyên mục (English)"}
          </label>
          <input
            type="text"
            required={lang === "vi"}
            value={lang === "vi" ? name : nameEn}
            onChange={(e) => {
              if (lang === "vi") {
                setName(e.target.value);
                if (!isEdit) setSlug(toVietnameseSlug(e.target.value));
              } else {
                setNameEn(e.target.value);
              }
            }}
            placeholder={lang === "vi" ? "VD: Sự kiện & Hội thảo" : "e.g. Events & Seminars"}
            className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_110px]">
          <div>
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              Đường dẫn trang
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="su-kien-hoi-thao"
              className="h-9 w-full border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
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

        <label className="flex cursor-pointer items-start gap-2 pt-1 text-[13px] font-medium text-brand-navy">
          <input
            type="checkbox"
            checked={isNewsRoot}
            disabled={editing?.id === "1"}
            onChange={(e) => setIsNewsRoot(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-brand-primary"
          />
          <span>
            Thuộc nhóm <strong>Tin tức</strong> (bỏ chọn nếu là mục trong phần{" "}
            <strong>Giới thiệu</strong> ở cuối trang)
          </span>
        </label>
      </form>
    </AdminModal>
  );
}
