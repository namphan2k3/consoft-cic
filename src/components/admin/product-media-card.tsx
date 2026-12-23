"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import type { ProductDocument } from "@/features/products/schema";
import { normalizeVideoEmbedInput } from "@/lib/sanitize-html";
import { ProductDocumentsEditor } from "./product-documents-editor";

interface ProductMediaCardProps {
  lang: "vi" | "en";
  documents: ProductDocument[];
  documentsEn: ProductDocument[];
  downloadFile: string;
  videoEmbedHtml: string;
  onDocumentsChange: (next: ProductDocument[]) => void;
  onDocumentsEnChange: (next: ProductDocument[]) => void;
  onDownloadFileChange: (next: string) => void;
  onVideoEmbedChange: (next: string) => void;
  onUploadError?: (msg: string) => void;
}

export function ProductMediaCard({
  lang,
  documents,
  documentsEn,
  downloadFile,
  videoEmbedHtml,
  onDocumentsChange,
  onDocumentsEnChange,
  onDownloadFileChange,
  onVideoEmbedChange,
  onUploadError,
}: ProductMediaCardProps) {
  const [uploadingDownload, setUploadingDownload] = useState(false);
  const videoPreview = normalizeVideoEmbedInput(videoEmbedHtml);

  const handleUploadDownloadFile = async (file: File) => {
    setUploadingDownload(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "documents");
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const json = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !json.ok || !json.url) {
        onUploadError?.(json.error ?? "Không thể tải tệp bộ cài lên.");
        return;
      }
      onDownloadFileChange(json.url);
    } catch {
      onUploadError?.("Lỗi kết nối khi tải tệp bộ cài.");
    } finally {
      setUploadingDownload(false);
    }
  };

  return (
    <section
      id="tai-lieu-video"
      className="scroll-mt-24 space-y-5 border border-line bg-white p-5"
    >
      <h2 className="border-b border-line pb-2.5 text-[15px] font-bold text-brand-navy">
        Tài liệu &amp; Video giới thiệu
      </h2>

      <ProductDocumentsEditor
        label={
          lang === "vi"
            ? "Danh sách tài liệu đính kèm"
            : "Danh sách tài liệu (English)"
        }
        items={lang === "vi" ? documents : documentsEn}
        onChange={(next) =>
          lang === "vi" ? onDocumentsChange(next) : onDocumentsEnChange(next)
        }
        onUploadError={onUploadError}
      />

      <div>
        <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
          Đường dẫn tải bộ cài (tùy chọn)
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={downloadFile}
            onChange={(e) => onDownloadFileChange(e.target.value)}
            placeholder="https://... hoặc /uploads/..."
            className="h-9 min-w-[200px] flex-1 border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
          />
          <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-line-input bg-white px-3 text-[12px] font-semibold text-brand-navy hover:border-brand-primary hover:text-brand-primary">
            <Upload className="h-3.5 w-3.5" />
            <span>{uploadingDownload ? "Đang tải..." : "Tải tệp"}</span>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp,.gif"
              className="hidden"
              disabled={uploadingDownload}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleUploadDownloadFile(file);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </div>

      <div className="space-y-2.5">
        <label className="block text-[12.5px] font-bold text-brand-navy">
          Video giới thiệu (dán link YouTube hoặc mã nhúng)
        </label>
        <textarea
          rows={2}
          value={videoEmbedHtml}
          onChange={(e) => onVideoEmbedChange(e.target.value)}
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
    </section>
  );
}
