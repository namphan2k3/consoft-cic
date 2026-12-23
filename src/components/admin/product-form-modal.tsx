"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Category } from "@/features/categories/schema";
import type { Product, ProductDocument } from "@/features/products/schema";
import { normalizeVideoEmbedInput } from "@/lib/sanitize-html";
import { toVietnameseSlug } from "@/lib/slug";
import { AdminBilingualTabs } from "./admin-bilingual-tabs";
import { AdminImageField } from "./admin-image-field";
import { AdminModal } from "./admin-modal";
import { AdminSeoBox } from "./admin-seo-box";
import { ProductDocumentsEditor } from "./product-documents-editor";
import { RichTextEditor } from "./rich-text-editor";

type ModalTab = "general" | "content" | "media" | "seo";

interface ProductFormModalProps {
  open: boolean;
  editing: Product | null;
  categories: Category[];
  onClose: () => void;
  onSaved: (item: Product, isEdit: boolean) => void;
  onError: (msg: string) => void;
}

const FORM_ID = "admin-product-form";

const EMPTY_SEO = { title: "", description: "", keywords: "" };

export function ProductFormModal({
  open,
  editing,
  categories,
  onClose,
  onSaved,
  onError,
}: ProductFormModalProps) {
  const isEdit = Boolean(editing);
  const [tab, setTab] = useState<ModalTab>("general");
  const [lang, setLang] = useState<"vi" | "en">("vi");
  const [name, setName] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [code, setCode] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [shortFeature, setShortFeature] = useState("");
  const [shortFeatureEn, setShortFeatureEn] = useState("");
  const [descriptionHtml, setDescriptionHtml] = useState("");
  const [descriptionHtmlEn, setDescriptionHtmlEn] = useState("");
  const [systemConfigHtml, setSystemConfigHtml] = useState("");
  const [systemConfigHtmlEn, setSystemConfigHtmlEn] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");
  const [documents, setDocuments] = useState<ProductDocument[]>([]);
  const [documentsEn, setDocumentsEn] = useState<ProductDocument[]>([]);
  const [downloadFile, setDownloadFile] = useState("");
  const [videoEmbedHtml, setVideoEmbedHtml] = useState("");
  const [isFeaturedHome, setIsFeaturedHome] = useState(false);
  const [sortOrder, setSortOrder] = useState(100);
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [seo, setSeo] = useState(EMPTY_SEO);
  const [seoEn, setSeoEn] = useState(EMPTY_SEO);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTab("general");
    setLang("vi");
    if (editing) {
      setName(editing.name);
      setNameEn(editing.enData.name);
      setCode(editing.code);
      setSlug(editing.slug);
      setCategoryId(editing.categoryId && editing.categoryId !== "0" ? editing.categoryId : "");
      setShortFeature(editing.shortFeature);
      setShortFeatureEn(editing.enData.shortFeature);
      setDescriptionHtml(editing.descriptionHtml);
      setDescriptionHtmlEn(editing.enData.descriptionHtml);
      setSystemConfigHtml(editing.systemConfigHtml);
      setSystemConfigHtmlEn(editing.enData.systemConfigHtml);
      setImageUrl(editing.imageUrl);
      setBannerUrl(editing.bannerUrl);
      setDocuments(editing.documents);
      setDocumentsEn(editing.enData.documents);
      setDownloadFile(editing.downloadFile);
      setVideoEmbedHtml(editing.videoEmbedHtml);
      setIsFeaturedHome(editing.isFeaturedHome);
      setSortOrder(editing.sortOrder);
      setStatus(editing.status);
      setSeo(editing.seo);
      setSeoEn(editing.enData.seo);
    } else {
      setName("");
      setNameEn("");
      setCode("");
      setSlug("");
      setCategoryId("");
      setShortFeature("");
      setShortFeatureEn("");
      setDescriptionHtml("");
      setDescriptionHtmlEn("");
      setSystemConfigHtml("");
      setSystemConfigHtmlEn("");
      setImageUrl("");
      setBannerUrl("");
      setDocuments([]);
      setDocumentsEn([]);
      setDownloadFile("");
      setVideoEmbedHtml("");
      setIsFeaturedHome(false);
      setSortOrder(100);
      setStatus("published");
      setSeo(EMPTY_SEO);
      setSeoEn(EMPTY_SEO);
    }
  }, [open, editing]);

  const videoPreview = normalizeVideoEmbedInput(videoEmbedHtml);
  const selectedCategorySlug =
    categories.find((c) => c.id === categoryId)?.slug ?? editing?.categorySlug ?? "sp-khac";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        name,
        code,
        slug: slug || toVietnameseSlug(name),
        categoryId: categoryId || null,
        shortFeature,
        descriptionHtml,
        systemConfigHtml,
        imageUrl,
        bannerUrl,
        documents,
        downloadFile,
        videoEmbedHtml,
        isFeaturedHome,
        sortOrder: Number(sortOrder) || 0,
        status,
        seo,
        enData: {
          name: nameEn,
          shortFeature: shortFeatureEn,
          descriptionHtml: descriptionHtmlEn,
          systemConfigHtml: systemConfigHtmlEn,
          documents: documentsEn,
          seo: seoEn,
        },
      };
      const url = editing ? `/api/admin/products/${editing.id}` : "/api/admin/products";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok?: boolean; item?: Product; error?: string };
      if (!res.ok || !json.ok || !json.item) {
        onError(json.error ?? "Không thể lưu sản phẩm.");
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

  const tabs: Array<{ key: ModalTab; label: string }> = [
    { key: "general", label: "Thông tin chung" },
    { key: "content", label: "Mô tả & Cấu hình" },
    { key: "media", label: "Tài liệu & Video" },
    { key: "seo", label: "Tìm kiếm Google" },
  ];

  return (
    <AdminModal
      open={open}
      title={isEdit ? `Sửa sản phẩm: ${editing?.name ?? ""}` : "Thêm sản phẩm mới"}
      maxWidthClass="max-w-5xl"
      busy={busy}
      onClose={onClose}
      footer={
        <>
          <button type="button" disabled={busy} onClick={onClose} className="h-10 border border-line-input bg-white px-4 text-[13.5px] font-semibold text-brand-navy hover:bg-surface-soft">
            Hủy bỏ
          </button>
          <button type="submit" form={FORM_ID} disabled={busy} className="btn-cic min-h-[40px] px-5 py-2 disabled:opacity-50">
            {busy ? "Đang lưu..." : isEdit ? "Lưu thay đổi" : "Tạo sản phẩm"}
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <div className="flex flex-wrap gap-1" role="tablist">
            {tabs.map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={tab === item.key}
                onClick={() => setTab(item.key)}
                className={`border-b-2 px-3 py-1.5 text-[13px] font-bold transition-colors ${
                  tab === item.key
                    ? "border-brand-primary text-brand-primary"
                    : "border-transparent text-ink-muted hover:text-brand-navy"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <AdminBilingualTabs
            value={lang}
            onChange={setLang}
            hasEnContent={Boolean(nameEn.trim() || descriptionHtmlEn.trim() || systemConfigHtmlEn.trim())}
          />
        </div>

        {tab === "general" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
                {lang === "vi" ? "Tên sản phẩm *" : "Tên sản phẩm (English)"}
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
                placeholder={lang === "vi" ? "VD: SAP2000" : "e.g. SAP2000"}
                className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">Mã phần mềm</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="VD: CSI-SAP2000"
                className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">Danh mục sản phẩm</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="h-9 w-full appearance-auto border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
              >
                <option value="">— Chưa phân nhóm —</option>
                {[...categories].sort((a, b) => a.name.localeCompare(b.name, "vi")).map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">Thứ tự</label>
                <input
                  type="number"
                  min={0}
                  max={9999}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value))}
                  className="h-9 w-full border border-line-input bg-white px-3 text-[13px]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">Hiển thị</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "published" | "draft")}
                  className="h-9 w-full appearance-auto border border-line-input bg-white px-2.5 text-[13px] font-semibold text-brand-navy"
                >
                  <option value="published">Đang hiển thị</option>
                  <option value="draft">Đang ẩn</option>
                </select>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
                {lang === "vi" ? "Mô tả ngắn" : "Mô tả ngắn (English)"}
              </label>
              <textarea
                rows={2}
                value={lang === "vi" ? shortFeature : shortFeatureEn}
                onChange={(e) =>
                  lang === "vi" ? setShortFeature(e.target.value) : setShortFeatureEn(e.target.value)
                }
                className="w-full border border-line-input bg-white p-2.5 text-[13px] focus:border-brand-primary focus:outline-none"
              />
            </div>

            <AdminImageField label="Ảnh đại diện sản phẩm" value={imageUrl} onChange={setImageUrl} folder="products" onUploadError={onError} />
            <AdminImageField label="Ảnh banner trang chi tiết" value={bannerUrl} onChange={setBannerUrl} folder="banners" onUploadError={onError} />

            <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-brand-navy sm:col-span-2">
              <input
                type="checkbox"
                checked={isFeaturedHome}
                onChange={(e) => setIsFeaturedHome(e.target.checked)}
                className="h-4 w-4 accent-brand-primary"
              />
              <span>Hiển thị trong mục &ldquo;Sản phẩm nổi bật&rdquo; ở trang chủ</span>
            </label>
          </div>
        )}

        {tab === "content" && (
          <div className="space-y-6">
            <div>
              <label className="mb-1.5 block text-[13px] font-bold text-brand-navy">
                {lang === "vi" ? "Tổng quan sản phẩm" : "Tổng quan sản phẩm (English)"}
              </label>
              <RichTextEditor
                editorId={`product-overview-${lang}`}
                label={lang === "vi" ? "Tổng quan sản phẩm" : "Tổng quan sản phẩm tiếng Anh"}
                value={lang === "vi" ? descriptionHtml : descriptionHtmlEn}
                onChange={(html) =>
                  lang === "vi" ? setDescriptionHtml(html) : setDescriptionHtmlEn(html)
                }
                minHeight={260}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-bold text-brand-navy">
                {lang === "vi" ? "Cấu hình hệ thống yêu cầu" : "Cấu hình hệ thống (English)"}
              </label>
              <RichTextEditor
                editorId={`product-config-${lang}`}
                label={lang === "vi" ? "Cấu hình hệ thống" : "Cấu hình hệ thống tiếng Anh"}
                value={lang === "vi" ? systemConfigHtml : systemConfigHtmlEn}
                onChange={(html) =>
                  lang === "vi" ? setSystemConfigHtml(html) : setSystemConfigHtmlEn(html)
                }
                minHeight={200}
              />
            </div>
          </div>
        )}

        {tab === "media" && (
          <div className="space-y-6">
            <ProductDocumentsEditor
              label={lang === "vi" ? "Danh sách tài liệu đính kèm" : "Danh sách tài liệu (English)"}
              items={lang === "vi" ? documents : documentsEn}
              onChange={(next) => (lang === "vi" ? setDocuments(next) : setDocumentsEn(next))}
            />

            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
                Đường dẫn tải bộ cài (tùy chọn)
              </label>
              <input
                type="text"
                value={downloadFile}
                onChange={(e) => setDownloadFile(e.target.value)}
                placeholder="https://..."
                className="h-9 w-full border border-line-input bg-white px-3 text-[13px]"
              />
            </div>

            <div className="space-y-2.5">
              <label className="block text-[12.5px] font-bold text-brand-navy">
                Video giới thiệu (dán link YouTube hoặc mã nhúng)
              </label>
              <textarea
                rows={2}
                value={videoEmbedHtml}
                onChange={(e) => setVideoEmbedHtml(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... hoặc https://youtu.be/..."
                className="w-full border border-line-input bg-white p-2.5 text-[13px] focus:border-brand-primary focus:outline-none"
              />
              {videoPreview && (
                <div
                  className="legacy-html-content mx-auto max-w-2xl border border-line bg-surface-soft p-2"
                  dangerouslySetInnerHTML={{ __html: videoPreview }}
                />
              )}
            </div>
          </div>
        )}

        {tab === "seo" && (
          <AdminSeoBox
            slug={slug}
            title={lang === "vi" ? seo.title : seoEn.title}
            description={lang === "vi" ? seo.description : seoEn.description}
            keywords={lang === "vi" ? seo.keywords : seoEn.keywords}
            pathPrefix={
              lang === "vi"
                ? `/san-pham/${selectedCategorySlug}/`
                : `/en/products/${selectedCategorySlug}/`
            }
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
        )}
      </form>
    </AdminModal>
  );
}
