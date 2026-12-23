"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { Category } from "@/features/categories/schema";
import { toVietnameseSlug } from "@/lib/slug";
import { AdminBilingualTabs } from "./admin-bilingual-tabs";
import { AdminImageField } from "./admin-image-field";
import { AdminModal } from "./admin-modal";
import { AdminSeoBox } from "./admin-seo-box";
import { RichTextEditor } from "./rich-text-editor";

interface CategoryFormModalProps {
  open: boolean;
  editing: Category | null;
  allCategories: Category[];
  onClose: () => void;
  onSaved: (item: Category, isEdit: boolean) => void;
  onError: (msg: string) => void;
}

const FORM_ID = "admin-category-form";

function collectBlockedParentIds(id: string, items: Category[]): Set<string> {
  const blocked = new Set<string>([id]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const c of items) {
      if (c.parentId && blocked.has(c.parentId) && !blocked.has(c.id)) {
        blocked.add(c.id);
        changed = true;
      }
    }
  }
  return blocked;
}

export function CategoryFormModal({
  open,
  editing,
  allCategories,
  onClose,
  onSaved,
  onError,
}: CategoryFormModalProps) {
  const isEdit = Boolean(editing);
  const [lang, setLang] = useState<"vi" | "en">("vi");
  const [name, setName] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [slug, setSlug] = useState("");
  const [parentId, setParentId] = useState("");
  const [summary, setSummary] = useState("");
  const [summaryEn, setSummaryEn] = useState("");
  const [descriptionHtml, setDescriptionHtml] = useState("");
  const [descriptionHtmlEn, setDescriptionHtmlEn] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");
  const [showProductsInMenu, setShowProductsInMenu] = useState(false);
  const [showHome, setShowHome] = useState(false);
  const [sortOrder, setSortOrder] = useState(100);
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [seo, setSeo] = useState({ title: "", description: "", keywords: "" });
  const [seoEn, setSeoEn] = useState({ title: "", description: "", keywords: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLang("vi");
    if (editing) {
      setName(editing.name);
      setNameEn(editing.enData.name);
      setSlug(editing.slug);
      setParentId(editing.parentId ?? "");
      setSummary(editing.summary);
      setSummaryEn(editing.enData.summary);
      setDescriptionHtml(editing.descriptionHtml);
      setDescriptionHtmlEn(editing.enData.descriptionHtml);
      setBannerUrl(editing.bannerUrl);
      setShowProductsInMenu(editing.showProductsInMenu);
      setShowHome(editing.showHome);
      setSortOrder(editing.sortOrder);
      setStatus(editing.status);
      setSeo(editing.seo);
      setSeoEn(editing.enData.seo);
    } else {
      setName("");
      setNameEn("");
      setSlug("");
      setParentId("");
      setSummary("");
      setSummaryEn("");
      setDescriptionHtml("");
      setDescriptionHtmlEn("");
      setBannerUrl("");
      setShowProductsInMenu(false);
      setShowHome(false);
      setSortOrder(100);
      setStatus("published");
      setSeo({ title: "", description: "", keywords: "" });
      setSeoEn({ title: "", description: "", keywords: "" });
    }
  }, [open, editing]);

  const parentOptions = useMemo(() => {
    const blocked = editing ? collectBlockedParentIds(editing.id, allCategories) : new Set<string>();
    return allCategories
      .filter((c) => !blocked.has(c.id))
      .sort((a, b) => a.name.localeCompare(b.name, "vi"));
  }, [editing, allCategories]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        name,
        slug: slug || toVietnameseSlug(name),
        parentId: parentId || null,
        summary,
        descriptionHtml,
        bannerUrl,
        showProductsInMenu,
        showHome,
        sortOrder: Number(sortOrder) || 0,
        status,
        seo,
        enData: {
          name: nameEn,
          summary: summaryEn,
          descriptionHtml: descriptionHtmlEn,
          seo: seoEn,
        },
      };
      const url = editing ? `/api/admin/categories/${editing.id}` : "/api/admin/categories";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok?: boolean; item?: Category; error?: string };
      if (!res.ok || !json.ok || !json.item) {
        onError(json.error ?? "Không thể lưu danh mục.");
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
      title={isEdit ? `Sửa danh mục: ${editing?.name ?? ""}` : "Thêm danh mục mới"}
      maxWidthClass="max-w-4xl"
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
            className="btn-cic min-h-[40px] px-5 py-2 disabled:opacity-50"
          >
            {busy ? "Đang lưu..." : isEdit ? "Lưu thay đổi" : "Tạo danh mục"}
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <AdminBilingualTabs
            value={lang}
            onChange={setLang}
            hasEnContent={Boolean(nameEn.trim() || summaryEn.trim() || descriptionHtmlEn.trim())}
          />
          <select
            aria-label="Trạng thái hiển thị"
            value={status}
            onChange={(e) => setStatus(e.target.value as "published" | "draft")}
            className="h-9 appearance-auto border border-line-input bg-white px-3 text-[13px] font-semibold text-brand-navy"
          >
            <option value="published">Đang hiển thị</option>
            <option value="draft">Đang ẩn</option>
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              {lang === "vi" ? "Tên danh mục *" : "Tên danh mục (English)"}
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
              placeholder={lang === "vi" ? "VD: Phần mềm Kết cấu" : "e.g. Structural Software"}
              className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              Thuộc danh mục cha
            </label>
            <select
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              className="h-9 w-full appearance-auto border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
            >
              <option value="">— Là danh mục gốc —</option>
              {parentOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              Thứ tự hiển thị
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

          <div className="sm:col-span-2">
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              {lang === "vi" ? "Tóm tắt ngắn" : "Tóm tắt ngắn (English)"}
            </label>
            <textarea
              rows={2}
              value={lang === "vi" ? summary : summaryEn}
              onChange={(e) =>
                lang === "vi" ? setSummary(e.target.value) : setSummaryEn(e.target.value)
              }
              className="w-full border border-line-input bg-white p-2.5 text-[13px] focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-[12.5px] font-bold text-brand-navy">
              {lang === "vi" ? "Mô tả chi tiết danh mục" : "Mô tả chi tiết danh mục (English)"}
            </label>
            <RichTextEditor
              editorId={`category-desc-${lang}`}
              label={lang === "vi" ? "Mô tả danh mục" : "Mô tả danh mục tiếng Anh"}
              value={lang === "vi" ? descriptionHtml : descriptionHtmlEn}
              onChange={(html) =>
                lang === "vi" ? setDescriptionHtml(html) : setDescriptionHtmlEn(html)
              }
              minHeight={180}
            />
          </div>

          <div className="sm:col-span-2">
            <AdminImageField
              label="Ảnh banner đầu trang danh mục"
              value={bannerUrl}
              onChange={setBannerUrl}
              folder="categories"
              onUploadError={onError}
            />
          </div>

          <div className="flex flex-wrap gap-6 sm:col-span-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-brand-navy">
              <input
                type="checkbox"
                checked={showProductsInMenu}
                onChange={(e) => setShowProductsInMenu(e.target.checked)}
                className="h-4 w-4 accent-brand-primary"
              />
              <span>Hiển thị sản phẩm con trên menu thả xuống</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-brand-navy">
              <input
                type="checkbox"
                checked={showHome}
                onChange={(e) => setShowHome(e.target.checked)}
                className="h-4 w-4 accent-brand-primary"
              />
              <span>Ưu tiên hiển thị ở trang chủ</span>
            </label>
          </div>
        </div>

        <AdminSeoBox
          slug={slug}
          title={lang === "vi" ? seo.title : seoEn.title}
          description={lang === "vi" ? seo.description : seoEn.description}
          keywords={lang === "vi" ? seo.keywords : seoEn.keywords}
          pathPrefix={lang === "vi" ? "/san-pham/" : "/en/products/"}
          onChange={(next) => {
            if (next.slug !== undefined) setSlug(next.slug);
            if (lang === "vi") {
              setSeo((prev) => ({
                title: next.title ?? prev.title,
                description: next.description ?? prev.description,
                keywords: next.keywords ?? prev.keywords,
              }));
            } else {
              setSeoEn((prev) => ({
                title: next.title ?? prev.title,
                description: next.description ?? prev.description,
                keywords: next.keywords ?? prev.keywords,
              }));
            }
          }}
        />
      </form>
    </AdminModal>
  );
}
