"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Category } from "@/features/categories/schema";
import type { Product, ProductDocument } from "@/features/products/schema";
import { toVietnameseSlug } from "@/lib/slug";
import { AdminBilingualTabs } from "./admin-bilingual-tabs";
import { AdminEditorActions } from "./admin-editor-actions";
import { AdminEditorHeader } from "./admin-editor-header";
import { AdminSeoBox } from "./admin-seo-box";
import { useAdminToast } from "./admin-toast";
import { ProductMediaCard } from "./product-media-card";
import { ProductSidebarPanel } from "./product-sidebar-panel";
import { RichTextEditor } from "./rich-text-editor";

interface ProductEditorFormProps {
  initialProduct?: Product | null;
  categories: Category[];
  featureCount?: number;
}

const FORM_ID = "admin-product-editor-form";
const EMPTY_SEO = { title: "", description: "", keywords: "" };

const QUICK_LINKS = [
  { href: "#thong-tin", label: "Thông tin" },
  { href: "#tong-quan", label: "Tổng quan" },
  { href: "#cau-hinh", label: "Cấu hình" },
  { href: "#tai-lieu-video", label: "Tài liệu & Video" },
  { href: "#tim-kiem-google", label: "Tìm kiếm Google" },
];

export function ProductEditorForm({
  initialProduct = null,
  categories,
  featureCount = 0,
}: ProductEditorFormProps) {
  const router = useRouter();
  const { showToast } = useAdminToast();
  const isEdit = Boolean(initialProduct);

  const [lang, setLang] = useState<"vi" | "en">("vi");
  const [name, setName] = useState(initialProduct?.name ?? "");
  const [nameEn, setNameEn] = useState(initialProduct?.enData.name ?? "");
  const [code, setCode] = useState(initialProduct?.code ?? "");
  const [slug, setSlug] = useState(initialProduct?.slug ?? "");
  const [categoryId, setCategoryId] = useState(
    initialProduct?.categoryId && initialProduct.categoryId !== "0"
      ? initialProduct.categoryId
      : "",
  );
  const [shortFeature, setShortFeature] = useState(
    initialProduct?.shortFeature ?? "",
  );
  const [shortFeatureEn, setShortFeatureEn] = useState(
    initialProduct?.enData.shortFeature ?? "",
  );
  const [descriptionHtml, setDescriptionHtml] = useState(
    initialProduct?.descriptionHtml ?? "",
  );
  const [descriptionHtmlEn, setDescriptionHtmlEn] = useState(
    initialProduct?.enData.descriptionHtml ?? "",
  );
  const [systemConfigHtml, setSystemConfigHtml] = useState(
    initialProduct?.systemConfigHtml ?? "",
  );
  const [systemConfigHtmlEn, setSystemConfigHtmlEn] = useState(
    initialProduct?.enData.systemConfigHtml ?? "",
  );
  const [imageUrl, setImageUrl] = useState(initialProduct?.imageUrl ?? "");
  const [bannerUrl, setBannerUrl] = useState(initialProduct?.bannerUrl ?? "");
  const [documents, setDocuments] = useState<ProductDocument[]>(
    initialProduct?.documents ?? [],
  );
  const [documentsEn, setDocumentsEn] = useState<ProductDocument[]>(
    initialProduct?.enData.documents ?? [],
  );
  const [downloadFile, setDownloadFile] = useState(
    initialProduct?.downloadFile ?? "",
  );
  const [videoEmbedHtml, setVideoEmbedHtml] = useState(
    initialProduct?.videoEmbedHtml ?? "",
  );
  const [isFeaturedHome, setIsFeaturedHome] = useState(
    initialProduct?.isFeaturedHome ?? false,
  );
  const [sortOrder, setSortOrder] = useState(initialProduct?.sortOrder ?? 100);
  const [status, setStatus] = useState<"published" | "draft">(
    initialProduct?.status ?? "published",
  );
  const [seo, setSeo] = useState(initialProduct?.seo ?? EMPTY_SEO);
  const [seoEn, setSeoEn] = useState(initialProduct?.enData.seo ?? EMPTY_SEO);
  const [busy, setBusy] = useState(false);
  const submitModeRef = useRef<"stay" | "close">("stay");

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.name.localeCompare(b.name, "vi")),
    [categories],
  );

  const selectedCategorySlug =
    categories.find((c) => c.id === categoryId)?.slug ??
    initialProduct?.categorySlug ??
    "sp-khac";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setLang("vi");
      showToast("Vui lòng nhập tên sản phẩm tiếng Việt trước khi lưu.", "error");
      return;
    }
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
      const url = initialProduct
        ? `/api/admin/products/${initialProduct.id}`
        : "/api/admin/products";
      const res = await fetch(url, {
        method: initialProduct ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        item?: Product;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.item) {
        showToast(json.error ?? "Không thể lưu sản phẩm.", "error");
        setBusy(false);
        return;
      }
      if (submitModeRef.current === "close") {
        showToast(isEdit ? "Đã cập nhật sản phẩm." : "Đã thêm sản phẩm mới.");
        router.push("/admin/products");
        router.refresh();
      } else if (isEdit) {
        showToast("Đã cập nhật sản phẩm.");
        setSlug(json.item.slug);
        setBusy(false);
        router.refresh();
      } else {
        showToast("Đã thêm sản phẩm mới.");
        router.push(`/admin/products/${json.item.id}`);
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
        backHref="/admin/products"
        backLabel="Quay lại danh sách sản phẩm"
        title={
          isEdit
            ? `Sửa sản phẩm: ${initialProduct?.name ?? ""}`
            : "Thêm sản phẩm mới"
        }
        subtitle="Soạn thảo nội dung tổng quan, cấu hình yêu cầu, tài liệu tải về, video giới thiệu và hiển thị Google."
        previewHref={
          initialProduct
            ? `/san-pham/${initialProduct.categorySlug}/${initialProduct.slug}`
            : undefined
        }
        tabs={
          initialProduct
            ? [
                {
                  label: "Thông tin sản phẩm",
                  href: `/admin/products/${initialProduct.id}`,
                  active: true,
                },
                {
                  label: "Các mục tính năng",
                  href: `/admin/products/${initialProduct.id}/features`,
                  active: false,
                  count: featureCount,
                },
              ]
            : undefined
        }
        actions={
          <AdminEditorActions
            cancelHref="/admin/products"
            formId={FORM_ID}
            busy={busy}
            primaryLabel={isEdit ? "Lưu thay đổi" : "Tạo sản phẩm"}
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
          <div className="sticky top-16 z-20 flex flex-wrap items-center justify-between gap-3 border border-line bg-white px-4 py-2.5 shadow-sm">
            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="border border-line bg-surface-soft px-2.5 py-1 text-[12px] font-semibold text-ink-body transition-colors hover:border-brand-primary hover:text-brand-primary"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <AdminBilingualTabs
              value={lang}
              onChange={setLang}
              hasEnContent={Boolean(
                nameEn.trim() ||
                  descriptionHtmlEn.trim() ||
                  systemConfigHtmlEn.trim(),
              )}
            />
          </div>

          <section
            id="thong-tin"
            className="scroll-mt-24 space-y-4 border border-line bg-white p-5"
          >
            <h2 className="border-b border-line pb-2.5 text-[15px] font-bold text-brand-navy">
              Thông tin cơ bản
            </h2>
            <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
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
                  className="h-10 w-full border border-line-input bg-white px-3 text-[14px] focus:border-brand-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
                  Mã phần mềm
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="VD: CSI-SAP2000"
                  className="h-10 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
                {lang === "vi" ? "Mô tả ngắn" : "Mô tả ngắn (English)"}
              </label>
              <textarea
                rows={3}
                value={lang === "vi" ? shortFeature : shortFeatureEn}
                onChange={(e) =>
                  lang === "vi"
                    ? setShortFeature(e.target.value)
                    : setShortFeatureEn(e.target.value)
                }
                className="w-full border border-line-input bg-white p-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
              />
            </div>
          </section>

          <section
            id="tong-quan"
            className="scroll-mt-24 space-y-3 border border-line bg-white p-5"
          >
            <h2 className="border-b border-line pb-2.5 text-[15px] font-bold text-brand-navy">
              {lang === "vi"
                ? "Tổng quan sản phẩm"
                : "Tổng quan sản phẩm (English)"}
            </h2>
            <RichTextEditor
              editorId={`product-overview-${lang}`}
              label={
                lang === "vi"
                  ? "Tổng quan sản phẩm"
                  : "Tổng quan sản phẩm tiếng Anh"
              }
              value={lang === "vi" ? descriptionHtml : descriptionHtmlEn}
              onChange={(html) =>
                lang === "vi"
                  ? setDescriptionHtml(html)
                  : setDescriptionHtmlEn(html)
              }
              minHeight={300}
            />
          </section>

          <section
            id="cau-hinh"
            className="scroll-mt-24 space-y-3 border border-line bg-white p-5"
          >
            <h2 className="border-b border-line pb-2.5 text-[15px] font-bold text-brand-navy">
              {lang === "vi"
                ? "Cấu hình hệ thống yêu cầu"
                : "Cấu hình hệ thống (English)"}
            </h2>
            <RichTextEditor
              editorId={`product-config-${lang}`}
              label={
                lang === "vi"
                  ? "Cấu hình hệ thống"
                  : "Cấu hình hệ thống tiếng Anh"
              }
              value={lang === "vi" ? systemConfigHtml : systemConfigHtmlEn}
              onChange={(html) =>
                lang === "vi"
                  ? setSystemConfigHtml(html)
                  : setSystemConfigHtmlEn(html)
              }
              minHeight={220}
            />
          </section>

          <ProductMediaCard
            lang={lang}
            documents={documents}
            documentsEn={documentsEn}
            downloadFile={downloadFile}
            videoEmbedHtml={videoEmbedHtml}
            onDocumentsChange={setDocuments}
            onDocumentsEnChange={setDocumentsEn}
            onDownloadFileChange={setDownloadFile}
            onVideoEmbedChange={setVideoEmbedHtml}
            onUploadError={(msg) => showToast(msg, "error")}
          />

          <section
            id="tim-kiem-google"
            className="scroll-mt-24 border border-line bg-white p-5"
          >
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
          </section>
        </div>

        {/* Side Column */}
        <ProductSidebarPanel
          status={status}
          categoryId={categoryId}
          categories={sortedCategories}
          sortOrder={sortOrder}
          isFeaturedHome={isFeaturedHome}
          imageUrl={imageUrl}
          bannerUrl={bannerUrl}
          onStatusChange={setStatus}
          onCategoryChange={setCategoryId}
          onSortOrderChange={setSortOrder}
          onFeaturedChange={setIsFeaturedHome}
          onImageUrlChange={setImageUrl}
          onBannerUrlChange={setBannerUrl}
          onUploadError={(msg) => showToast(msg, "error")}
        />
      </form>
    </div>
  );
}
