"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Article, ArticleCategory } from "@/features/articles/schema";
import { toVietnameseSlug } from "@/lib/slug";
import { AdminBilingualTabs } from "./admin-bilingual-tabs";
import { AdminEditorActions } from "./admin-editor-actions";
import { AdminEditorHeader } from "./admin-editor-header";
import { AdminImageField } from "./admin-image-field";
import { AdminSeoBox } from "./admin-seo-box";
import { useAdminToast } from "./admin-toast";
import { RichTextEditor } from "./rich-text-editor";

interface ArticleEditorFormProps {
  initialArticle?: Article | null;
  categories: ArticleCategory[];
}

const FORM_ID = "admin-article-editor-form";
const EMPTY_SEO = { title: "", description: "", keywords: "" };

export function ArticleEditorForm({
  initialArticle = null,
  categories,
}: ArticleEditorFormProps) {
  const router = useRouter();
  const { showToast } = useAdminToast();
  const isEdit = Boolean(initialArticle);

  const defaultCatId =
    initialArticle?.categoryId ??
    categories.find((c) => c.id === "1")?.id ??
    categories[0]?.id ??
    "1";

  const [lang, setLang] = useState<"vi" | "en">("vi");
  const [title, setTitle] = useState(initialArticle?.title ?? "");
  const [titleEn, setTitleEn] = useState(initialArticle?.enData.title ?? "");
  const [slug, setSlug] = useState(initialArticle?.slug ?? "");
  const [categoryId, setCategoryId] = useState(defaultCatId);
  const [sapo, setSapo] = useState(initialArticle?.sapo ?? "");
  const [sapoEn, setSapoEn] = useState(initialArticle?.enData.sapo ?? "");
  const [contentHtml, setContentHtml] = useState(initialArticle?.contentHtml ?? "");
  const [contentHtmlEn, setContentHtmlEn] = useState(
    initialArticle?.enData.contentHtml ?? "",
  );
  const [imageUrl, setImageUrl] = useState(initialArticle?.imageUrl ?? "");
  const [publishedAt, setPublishedAt] = useState(
    initialArticle?.publishedAt?.slice(0, 10) ||
      new Date().toISOString().slice(0, 10),
  );
  const [sortOrder, setSortOrder] = useState(initialArticle?.sortOrder ?? 100);
  const [status, setStatus] = useState<"published" | "draft">(
    initialArticle?.status ?? "published",
  );
  const [seo, setSeo] = useState(initialArticle?.seo ?? EMPTY_SEO);
  const [seoEn, setSeoEn] = useState(initialArticle?.enData.seo ?? EMPTY_SEO);
  const [busy, setBusy] = useState(false);
  const submitModeRef = useRef<"stay" | "close">("close");

  const selectedCat = categories.find((c) => c.id === categoryId);
  const isNews = categoryId === "1" || Boolean(selectedCat?.isNewsRoot);
  const pathPrefix = isNews
    ? lang === "vi"
      ? "/tin-tuc/"
      : "/en/news/"
    : lang === "vi"
      ? "/gioi-thieu/"
      : "/en/about/";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setLang("vi");
      showToast("Vui lòng nhập tiêu đề tiếng Việt trước khi lưu.", "error");
      return;
    }
    setBusy(true);
    try {
      const payload = {
        title,
        slug: slug || toVietnameseSlug(title),
        categoryId,
        sapo,
        contentHtml,
        imageUrl,
        publishedAt,
        sortOrder: Number(sortOrder) || 0,
        status,
        seo,
        enData: {
          title: titleEn,
          sapo: sapoEn,
          contentHtml: contentHtmlEn,
          seo: seoEn,
        },
      };
      const url = initialArticle
        ? `/api/admin/articles/${initialArticle.id}`
        : "/api/admin/articles";
      const res = await fetch(url, {
        method: initialArticle ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        item?: Article;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.item) {
        showToast(json.error ?? "Không thể lưu bài viết.", "error");
        setBusy(false);
        return;
      }
      if (submitModeRef.current === "close") {
        showToast(isEdit ? "Đã cập nhật bài viết." : "Đã đăng bài viết mới.");
        router.push("/admin/articles");
        router.refresh();
      } else if (isEdit) {
        showToast("Đã cập nhật bài viết.");
        setSlug(json.item.slug);
        setBusy(false);
        router.refresh();
      } else {
        showToast("Đã đăng bài viết mới.");
        router.push(`/admin/articles/${json.item.id}`);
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
        backHref="/admin/articles"
        backLabel="Quay lại danh sách tin tức"
        title={isEdit ? `Sửa bài viết: ${initialArticle?.title ?? ""}` : "Thêm bài viết mới"}
        subtitle="Soạn thảo nội dung tin tức hoặc bài giới thiệu song ngữ Việt – Anh và tối ưu hiển thị Google."
        previewHref={
          initialArticle
            ? isNews
              ? `/tin-tuc/${initialArticle.slug}`
              : `/gioi-thieu/${initialArticle.slug}`
            : undefined
        }
        actions={
          <AdminEditorActions
            cancelHref="/admin/articles"
            formId={FORM_ID}
            busy={busy}
            primaryLabel={isEdit ? "Lưu thay đổi" : "Đăng bài viết"}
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
        <div className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-white px-4 py-3">
            <span className="text-[12.5px] font-semibold text-ink-muted">
              Ngôn ngữ nội dung đang chỉnh sửa
            </span>
            <AdminBilingualTabs
              value={lang}
              onChange={setLang}
              hasEnContent={Boolean(titleEn.trim() || sapoEn.trim() || contentHtmlEn.trim())}
            />
          </div>

          <section className="space-y-4 border border-line bg-white p-5">
            <h2 className="border-b border-line pb-2.5 text-[15px] font-bold text-brand-navy">
              Nội dung bài viết
            </h2>

            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
                {lang === "vi" ? "Tiêu đề bài viết *" : "Tiêu đề bài viết (English)"}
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
                placeholder={lang === "vi" ? "Nhập tiêu đề bài viết..." : "Enter article title..."}
                className="h-10 w-full border border-line-input bg-white px-3 text-[14px] focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
                {lang === "vi" ? "Tóm tắt ngắn" : "Tóm tắt ngắn (English)"}
              </label>
              <textarea
                rows={3}
                value={lang === "vi" ? sapo : sapoEn}
                onChange={(e) =>
                  lang === "vi" ? setSapo(e.target.value) : setSapoEn(e.target.value)
                }
                placeholder="Đoạn mở đầu hiển thị ngoài trang danh sách tin tức..."
                className="w-full border border-line-input bg-white p-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[12.5px] font-bold text-brand-navy">
                {lang === "vi" ? "Nội dung chi tiết" : "Nội dung chi tiết (English)"}
              </label>
              <RichTextEditor
                editorId={`article-content-${lang}`}
                label={lang === "vi" ? "Nội dung bài viết" : "Nội dung bài viết tiếng Anh"}
                value={lang === "vi" ? contentHtml : contentHtmlEn}
                onChange={(html) =>
                  lang === "vi" ? setContentHtml(html) : setContentHtmlEn(html)
                }
                minHeight={320}
              />
            </div>
          </section>

          <section className="border border-line bg-white p-5">
            <AdminSeoBox
              slug={slug}
              title={lang === "vi" ? seo.title : seoEn.title}
              description={lang === "vi" ? seo.description : seoEn.description}
              keywords={lang === "vi" ? seo.keywords : seoEn.keywords}
              pathPrefix={pathPrefix}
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

        <div className="space-y-5">
          <section className="space-y-4 border border-line bg-white p-5">
            <h2 className="border-b border-line pb-2.5 text-[14.5px] font-bold text-brand-navy">
              Xuất bản &amp; Phân loại
            </h2>

            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
                Trạng thái hiển thị
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "published" | "draft")}
                className="h-9 w-full appearance-auto border border-line-input bg-white px-3 text-[13px] font-semibold text-brand-navy focus:border-brand-primary focus:outline-none"
              >
                <option value="published">Đang hiển thị</option>
                <option value="draft">Đang ẩn</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
                Chuyên mục
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="h-9 w-full appearance-auto border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.isNewsRoot ? "Tin tức" : "Giới thiệu"})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
                Ngày đăng
              </label>
              <input
                type="date"
                value={publishedAt}
                onChange={(e) => setPublishedAt(e.target.value)}
                className="h-9 w-full border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
                Thứ tự ưu tiên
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
          </section>

          <section className="border border-line bg-white p-5">
            <h2 className="mb-3 border-b border-line pb-2.5 text-[14.5px] font-bold text-brand-navy">
              Ảnh đại diện
            </h2>
            <AdminImageField
              label="Ảnh bìa bài viết"
              value={imageUrl}
              onChange={setImageUrl}
              folder="articles"
              compact
              onUploadError={(msg) => showToast(msg, "error")}
            />
          </section>
        </div>
      </form>
    </div>
  );
}
