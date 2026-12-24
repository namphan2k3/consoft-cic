"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Unlink } from "lucide-react";
import type { Category } from "@/features/categories/schema";
import { toVietnameseSlug } from "@/lib/slug";
import { AdminBilingualTabs } from "./admin-bilingual-tabs";
import { AdminEditorActions } from "./admin-editor-actions";
import { AdminEditorHeader } from "./admin-editor-header";
import { AdminImageField } from "./admin-image-field";
import { AdminSeoBox } from "./admin-seo-box";
import { useAdminToast } from "./admin-toast";
import { RichTextEditor } from "./rich-text-editor";

interface CategoryEditorFormProps {
  initialCategory?: Category | null;
  allCategories: Category[];
}

const FORM_ID = "admin-category-editor-form";
const EMPTY_SEO = { title: "", description: "", keywords: "" };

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

export function CategoryEditorForm({
  initialCategory = null,
  allCategories,
}: CategoryEditorFormProps) {
  const router = useRouter();
  const { showToast } = useAdminToast();
  const isEdit = Boolean(initialCategory);

  const [lang, setLang] = useState<"vi" | "en">("vi");
  const [name, setName] = useState(initialCategory?.name ?? "");
  const [nameEn, setNameEn] = useState(initialCategory?.enData.name ?? "");
  const [slug, setSlug] = useState(initialCategory?.slug ?? "");
  const [parentId, setParentId] = useState(initialCategory?.parentId ?? "");
  const [summary, setSummary] = useState(initialCategory?.summary ?? "");
  const [summaryEn, setSummaryEn] = useState(initialCategory?.enData.summary ?? "");
  const [descriptionHtml, setDescriptionHtml] = useState(
    initialCategory?.descriptionHtml ?? "",
  );
  const [descriptionHtmlEn, setDescriptionHtmlEn] = useState(
    initialCategory?.enData.descriptionHtml ?? "",
  );
  const [bannerUrl, setBannerUrl] = useState(initialCategory?.bannerUrl ?? "");
  const [showProductsInMenu, setShowProductsInMenu] = useState(
    initialCategory?.showProductsInMenu ?? false,
  );
  const [showHome, setShowHome] = useState(initialCategory?.showHome ?? false);
  const [sortOrder, setSortOrder] = useState(initialCategory?.sortOrder ?? 100);
  const [status, setStatus] = useState<"published" | "draft">(
    initialCategory?.status ?? "published",
  );
  const [seo, setSeo] = useState(initialCategory?.seo ?? EMPTY_SEO);
  const [seoEn, setSeoEn] = useState(initialCategory?.enData.seo ?? EMPTY_SEO);
  const [busy, setBusy] = useState(false);
  const submitModeRef = useRef<"stay" | "close">("close");

  const parentOptions = useMemo(() => {
    const blocked = initialCategory
      ? collectBlockedParentIds(initialCategory.id, allCategories)
      : new Set<string>();
    return allCategories
      .filter((c) => !blocked.has(c.id))
      .sort((a, b) => a.name.localeCompare(b.name, "vi"));
  }, [initialCategory, allCategories]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setLang("vi");
      showToast("Vui lòng nhập tên danh mục tiếng Việt trước khi lưu.", "error");
      return;
    }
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
      const url = initialCategory
        ? `/api/admin/categories/${initialCategory.id}`
        : "/api/admin/categories";
      const res = await fetch(url, {
        method: initialCategory ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        item?: Category;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.item) {
        showToast(json.error ?? "Không thể lưu danh mục.", "error");
        setBusy(false);
        return;
      }
      if (submitModeRef.current === "close") {
        showToast(isEdit ? "Đã cập nhật danh mục." : "Đã thêm danh mục mới.");
        router.push("/admin/categories");
        router.refresh();
      } else if (isEdit) {
        showToast("Đã cập nhật danh mục.");
        setSlug(json.item.slug);
        setBusy(false);
        router.refresh();
      } else {
        showToast("Đã thêm danh mục mới.");
        router.push(`/admin/categories/${json.item.id}`);
        router.refresh();
      }
    } catch {
      showToast("Lỗi kết nối máy chủ.", "error");
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <AdminEditorHeader
        backHref="/admin/categories"
        backLabel="Quay lại danh sách danh mục"
        title={
          isEdit
            ? `Sửa danh mục: ${initialCategory?.name ?? ""}`
            : "Thêm danh mục mới"
        }
        subtitle="Thiết lập tên, mô tả chi tiết song ngữ, cấu trúc phân cấp và thông tin hiển thị Google."
        previewHref={
          initialCategory ? `/san-pham/${initialCategory.slug}` : undefined
        }
        actions={
          <AdminEditorActions
            cancelHref="/admin/categories"
            formId={FORM_ID}
            busy={busy}
            primaryLabel={isEdit ? "Lưu thay đổi" : "Tạo danh mục"}
            onSaveAndClose={() => { submitModeRef.current = "close"; }}
            onSaveStay={() => { submitModeRef.current = "stay"; }}
          />
        }
      />

      <form
        id={FORM_ID}
        onSubmit={(e) => void handleSubmit(e)}
        className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]"
      >
        {/* Main Column */}
        <div className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-white px-4 py-3">
            <span className="text-[12.5px] font-semibold text-ink-muted">
              Ngôn ngữ nội dung đang chỉnh sửa
            </span>
            <AdminBilingualTabs
              value={lang}
              onChange={setLang}
              hasEnContent={Boolean(
                nameEn.trim() || summaryEn.trim() || descriptionHtmlEn.trim(),
              )}
            />
          </div>

          <section className="space-y-4 border border-line bg-white p-5">
            <h2 className="border-b border-line pb-2.5 text-[15px] font-bold text-brand-navy">
              Thông tin &amp; Mô tả danh mục
            </h2>

            <div>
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
                placeholder={
                  lang === "vi"
                    ? "VD: Phần mềm Kết cấu"
                    : "e.g. Structural Software"
                }
                className="h-10 w-full border border-line-input bg-white px-3 text-[14px] focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
                {lang === "vi" ? "Tóm tắt ngắn" : "Tóm tắt ngắn (English)"}
              </label>
              <textarea
                rows={3}
                value={lang === "vi" ? summary : summaryEn}
                onChange={(e) =>
                  lang === "vi"
                    ? setSummary(e.target.value)
                    : setSummaryEn(e.target.value)
                }
                className="w-full border border-line-input bg-white p-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[12.5px] font-bold text-brand-navy">
                {lang === "vi"
                  ? "Mô tả chi tiết danh mục"
                  : "Mô tả chi tiết danh mục (English)"}
              </label>
              <RichTextEditor
                editorId={`category-desc-${lang}`}
                label={
                  lang === "vi" ? "Mô tả danh mục" : "Mô tả danh mục tiếng Anh"
                }
                value={lang === "vi" ? descriptionHtml : descriptionHtmlEn}
                onChange={(html) =>
                  lang === "vi"
                    ? setDescriptionHtml(html)
                    : setDescriptionHtmlEn(html)
                }
                minHeight={260}
              />
            </div>
          </section>

          <section className="border border-line bg-white p-5">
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
          </section>
        </div>

        {/* Side Column */}
        <div className="space-y-5">
          <section className="space-y-4 border border-line bg-white p-5">
            <h2 className="border-b border-line pb-2.5 text-[14.5px] font-bold text-brand-navy">
              Xuất bản &amp; Phân cấp
            </h2>

            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
                Trạng thái hiển thị
              </label>
              <select
                aria-label="Trạng thái hiển thị"
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "published" | "draft")
                }
                className="h-9 w-full appearance-auto border border-line-input bg-white px-3 text-[13px] font-semibold text-brand-navy focus:border-brand-primary focus:outline-none"
              >
                <option value="published">Đang hiển thị</option>
                <option value="draft">Đang ẩn</option>
              </select>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label className="block text-[12.5px] font-bold text-brand-navy">
                  Thuộc danh mục cha
                </label>
                {parentId && (
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/admin/categories/${parentId}`}
                      className="inline-flex items-center gap-0.5 text-[11.5px] font-semibold text-brand-primary hover:underline"
                    >
                      <span>Mở</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setParentId("")}
                      className="inline-flex items-center gap-0.5 text-[11.5px] font-semibold text-amber-800 hover:underline"
                    >
                      <Unlink className="h-3 w-3" />
                      <span>Gỡ liên kết</span>
                    </button>
                  </div>
                )}
              </div>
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

            <div className="space-y-2.5 border-t border-line pt-3">
              <label className="flex cursor-pointer items-start gap-2 text-[13px] font-medium text-brand-navy">
                <input
                  type="checkbox"
                  checked={showProductsInMenu}
                  onChange={(e) => setShowProductsInMenu(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-brand-primary"
                />
                <span>Hiển thị sản phẩm con trên menu thả xuống</span>
              </label>
              <label className="flex cursor-pointer items-start gap-2 text-[13px] font-medium text-brand-navy">
                <input
                  type="checkbox"
                  checked={showHome}
                  onChange={(e) => setShowHome(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-brand-primary"
                />
                <span>Ưu tiên hiển thị ở trang chủ</span>
              </label>
            </div>
          </section>

          <section className="border border-line bg-white p-5">
            <h2 className="mb-3 border-b border-line pb-2.5 text-[14.5px] font-bold text-brand-navy">
              Hình ảnh đại diện
            </h2>
            <AdminImageField
              label="Ảnh banner đầu trang danh mục"
              value={bannerUrl}
              onChange={setBannerUrl}
              folder="categories"
              compact
              onUploadError={(msg) => showToast(msg, "error")}
            />
          </section>
        </div>
      </form>
    </div>
  );
}
