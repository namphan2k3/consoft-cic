"use client";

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
}: ProductMediaCardProps) {
  const videoPreview = normalizeVideoEmbedInput(videoEmbedHtml);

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
      />

      <div>
        <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
          Đường dẫn tải bộ cài (tùy chọn)
        </label>
        <input
          type="text"
          value={downloadFile}
          onChange={(e) => onDownloadFileChange(e.target.value)}
          placeholder="https://..."
          className="h-9 w-full border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
        />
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
