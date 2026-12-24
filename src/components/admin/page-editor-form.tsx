"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { StaticPage } from "@/features/pages/schema";
import { toVietnameseSlug } from "@/lib/slug";
import { AdminBilingualTabs } from "./admin-bilingual-tabs";
import { AdminEditorActions } from "./admin-editor-actions";
import { AdminEditorHeader } from "./admin-editor-header";
import { AdminSeoBox } from "./admin-seo-box";
import { useAdminToast } from "./admin-toast";
import { RichTextEditor } from "./rich-text-editor";

interface PageEditorFormProps {
  initialPage?: StaticPage | null;
}

const FORM_ID = "admin-page-editor-form";
const EMPTY_SEO = { title: "", description: "", keywords: "" };
const PROTECTED_SLUGS = new Set(["footer", "hotline", "contact"]);

export function PageEditorForm({ initialPage = null }: PageEditorFormProps) {
  const router = useRouter();
  const { showToast } = useAdminToast();
  const isEdit = Boolean(initialPage);
  const isProtected = Boolean(initialPage && PROTECTED_SLUGS.has(initialPage.slug));

  const [lang, setLang] = useState<"vi" | "en">("vi");
  const [title, setTitle] = useState(initialPage?.title ?? "");
  const [titleEn, setTitleEn] = useState(initialPage?.enData.title ?? "");
  const [slug, setSlug] = useState(initialPage?.slug ?? "");
  const [contentHtml, setContentHtml] = useState(initialPage?.contentHtml ?? "");
  const [contentHtmlEn, setContentHtmlEn] = useState(initialPage?.enData.contentHtml ?? "");
  const [hnHtml, setHnHtml] = useState(initialPage?.extraJson.hnHtml ?? "");
  const [hnHtmlEn, setHnHtmlEn] = useState(initialPage?.extraJson.hnHtmlEn ?? "");
  const [hcmHtml, setHcmHtml] = useState(initialPage?.extraJson.hcmHtml ?? "");
  const [hcmHtmlEn, setHcmHtmlEn] = useState(initialPage?.extraJson.hcmHtmlEn ?? "");
  const [status, setStatus] = useState<"published" | "draft">(initialPage?.status ?? "published");
  const [seo, setSeo] = useState(initialPage?.seo ?? EMPTY_SEO);
  const [seoEn, setSeoEn] = useState(initialPage?.enData.seo ?? EMPTY_SEO);
  const [busy, setBusy] = useState(false);
  const submitModeRef = useRef<"stay" | "close">("close");

  const showBranches =
    slug === "footer" ||
    slug === "contact" ||
    Boolean(hnHtml || hnHtmlEn || hcmHtml || hcmHtmlEn);

  const previewHref = initialPage
    ? initialPage.slug === "contact"
      ? "/lien-he"
      : initialPage.slug === "footer" || initialPage.slug === "hotline"
        ? "/"
        : `/trang/${initialPage.slug}`
    : undefined;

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
        slug: isProtected ? initialPage?.slug : slug || toVietnameseSlug(title),
        contentHtml,
        extraJson: { hnHtml, hnHtmlEn, hcmHtml, hcmHtmlEn },
        status,
        seo,
        enData: { title: titleEn, contentHtml: contentHtmlEn, seo: seoEn },
      };
      const url = initialPage ? `/api/admin/pages/${initialPage.id}` : "/api/admin/pages";
      const res = await fetch(url, {
        method: initialPage ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok?: boolean; item?: StaticPage; error?: string };
      if (!res.ok || !json.ok || !json.item) {
        showToast(json.error ?? "Không thể lưu trang tĩnh.", "error");
        setBusy(false);
        return;
      }
      if (submitModeRef.current === "close") {
        showToast(isEdit ? "Đã cập nhật trang tĩnh." : "Đã tạo trang tĩnh mới.");
        router.push("/admin/pages");
        router.refresh();
      } else if (isEdit) {
        showToast("Đã cập nhật trang tĩnh.");
        setSlug(json.item.slug);
        setBusy(false);
        router.refresh();
      } else {
        showToast("Đã tạo trang tĩnh mới.");
        router.push(`/admin/pages/${json.item.id}`);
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
        backHref="/admin/pages"
        backLabel="Quay lại danh sách trang tĩnh"
        title={isEdit ? `Sửa trang: ${initialPage?.title ?? ""}` : "Thêm trang tĩnh mới"}
        subtitle="Biên tập nội dung song ngữ Việt – Anh và thông tin hiển thị Google."
        previewHref={previewHref}
        actions={
          <AdminEditorActions
            cancelHref="/admin/pages"
            formId={FORM_ID}
            busy={busy}
            primaryLabel={isEdit ? "Lưu thay đổi" : "Tạo trang tĩnh"}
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
              hasEnContent={Boolean(titleEn.trim() || contentHtmlEn.trim())}
            />
          </div>

          <section className="space-y-4 border border-line bg-white p-5">
            <h2 className="border-b border-line pb-2.5 text-[15px] font-bold text-brand-navy">
              Nội dung trang
            </h2>

            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
                {lang === "vi" ? "Tiêu đề trang *" : "Tiêu đề trang (English)"}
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
                placeholder={lang === "vi" ? "VD: Chính sách bảo mật" : "e.g. Privacy Policy"}
                className="h-10 w-full border border-line-input bg-white px-3 text-[14px] focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[12.5px] font-bold text-brand-navy">
                {lang === "vi" ? "Nội dung chính" : "Nội dung chính (English)"}
              </label>
              <RichTextEditor
                editorId={`page-content-${lang}`}
                label={lang === "vi" ? "Nội dung trang tĩnh" : "Nội dung trang tĩnh tiếng Anh"}
                value={lang === "vi" ? contentHtml : contentHtmlEn}
                onChange={(html) =>
                  lang === "vi" ? setContentHtml(html) : setContentHtmlEn(html)
                }
                minHeight={300}
              />
            </div>
          </section>

          {showBranches && (
            <section className="space-y-5 border border-line bg-white p-5">
              <h2 className="border-b border-line pb-2.5 text-[15px] font-bold text-brand-navy">
                Thông tin chi nhánh Hà Nội &amp; TP.HCM
              </h2>
              <div>
                <label className="mb-1.5 block text-[12.5px] font-bold text-brand-navy">
                  {lang === "vi" ? "Khối Hà Nội" : "Khối Hà Nội (English)"}
                </label>
                <RichTextEditor
                  editorId={`page-hn-${lang}`}
                  label={lang === "vi" ? "Thông tin Hà Nội" : "Thông tin Hà Nội tiếng Anh"}
                  value={lang === "vi" ? hnHtml : hnHtmlEn}
                  onChange={(html) => (lang === "vi" ? setHnHtml(html) : setHnHtmlEn(html))}
                  minHeight={160}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12.5px] font-bold text-brand-navy">
                  {lang === "vi" ? "Khối TP. Hồ Chí Minh" : "Khối TP. Hồ Chí Minh (English)"}
                </label>
                <RichTextEditor
                  editorId={`page-hcm-${lang}`}
                  label={lang === "vi" ? "Thông tin TP.HCM" : "Thông tin TP.HCM tiếng Anh"}
                  value={lang === "vi" ? hcmHtml : hcmHtmlEn}
                  onChange={(html) => (lang === "vi" ? setHcmHtml(html) : setHcmHtmlEn(html))}
                  minHeight={160}
                />
              </div>
            </section>
          )}

          <section className="border border-line bg-white p-5">
            <AdminSeoBox
              slug={slug}
              title={lang === "vi" ? seo.title : seoEn.title}
              description={lang === "vi" ? seo.description : seoEn.description}
              keywords={lang === "vi" ? seo.keywords : seoEn.keywords}
              pathPrefix={lang === "vi" ? "/trang/" : "/en/pages/"}
              onChange={(next) => {
                if (next.slug !== undefined && !isProtected) setSlug(next.slug);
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
              Xuất bản &amp; Vị trí
            </h2>
            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
                Trạng thái hiển thị
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "published" | "draft")}
                className="h-9 w-full appearance-auto border border-line-input bg-white px-3 text-[13px] font-semibold text-brand-navy"
              >
                <option value="published">Đang hiển thị</option>
                <option value="draft">Đang ẩn</option>
              </select>
            </div>
            <div className="border border-line bg-surface-soft p-3 text-[12.5px] leading-relaxed text-ink-body">
              {isProtected
                ? `Đây là trang hệ thống ("${initialPage?.slug}"). Đường dẫn được khóa để tránh gãy liên kết trên website.`
                : `Trang mới sẽ mở công khai tại /trang/${slug || "..."} (tiếng Việt) và /en/pages/${slug || "..."} (tiếng Anh).`}
            </div>
          </section>
        </div>
      </form>
    </div>
  );
}
