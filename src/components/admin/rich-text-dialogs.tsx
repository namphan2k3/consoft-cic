"use client";

import { useMemo } from "react";
import { CheckCircle2, FolderOpen, Upload } from "lucide-react";
import {
  parseSafeEmbedInput,
  type EmbedAspect,
  type EmbedProvider,
} from "@/lib/sanitize-html";

export type InsertDialogMode = "link" | "image" | "embed" | null;

const PROVIDER_LABELS: Record<EmbedProvider, string> = {
  youtube: "YouTube",
  google_maps: "Google Maps",
  facebook: "Facebook",
};

interface RichTextInsertDialogProps {
  mode: InsertDialogMode;
  url: string;
  alt: string;
  embedAspect: EmbedAspect;
  error: string;
  uploading: boolean;
  onUrlChange: (v: string) => void;
  onAltChange: (v: string) => void;
  onAspectChange: (aspect: EmbedAspect) => void;
  onUploadImage: (file: File) => void;
  onOpenLibrary?: () => void;
  onApply: () => void;
  onRemoveLink?: () => void;
  onCancel: () => void;
}

export function RichTextInsertDialog({
  mode,
  url,
  alt,
  embedAspect,
  error,
  uploading,
  onUrlChange,
  onAltChange,
  onAspectChange,
  onUploadImage,
  onOpenLibrary,
  onApply,
  onRemoveLink,
  onCancel,
}: RichTextInsertDialogProps) {
  const detectedEmbed = useMemo(() => {
    if (mode !== "embed" || !url.trim()) return null;
    const parsed = parseSafeEmbedInput(url);
    return parsed.ok ? parsed.embed : null;
  }, [mode, url]);

  if (!mode) return null;

  const placeholder =
    mode === "embed"
      ? "Dán link hoặc mã <iframe> từ YouTube, Google Maps hoặc Facebook..."
      : mode === "image"
        ? "Dán đường dẫn ảnh (/uploads/... hoặc https://...)"
        : "Dán đường dẫn liên kết (https://..., mailto:..., /...)";

  return (
    <div className="space-y-2 border-b border-line bg-brand-primary-light px-3 py-2.5">
      {mode === "embed" ? (
        <>
          <textarea
            rows={2}
            value={url}
            onChange={(e) => {
              const next = e.target.value;
              onUrlChange(next);
              const parsed = parseSafeEmbedInput(next);
              if (parsed.ok) onAspectChange(parsed.embed.defaultAspect);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                onCancel();
              }
            }}
            placeholder={placeholder}
            aria-label={placeholder}
            className="w-full border border-line-input bg-white px-2.5 py-2 text-[13px] focus:border-brand-primary focus:outline-none"
          />
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand-navy">
              <span>Tỷ lệ khung:</span>
              <select
                value={embedAspect}
                aria-label="Tỷ lệ khung nhúng"
                onChange={(e) => onAspectChange(e.target.value as EmbedAspect)}
                className="h-8 appearance-auto border border-line-input bg-white px-2 text-[12px] font-semibold text-brand-navy focus:border-brand-primary focus:outline-none"
              >
                <option value="16x9">Video ngang (16:9)</option>
                <option value="4x3">Bản đồ / Khung (4:3)</option>
                <option value="tall">Bài viết cao (480px)</option>
              </select>
            </label>
            {detectedEmbed && (
              <span className="inline-flex items-center gap-1 border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11.5px] font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Đã nhận diện: {PROVIDER_LABELS[detectedEmbed.provider]}</span>
              </span>
            )}
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={onApply}
                className="h-8 bg-brand-primary px-3 text-[12.5px] font-bold text-white hover:bg-brand-primary-hover"
              >
                Chèn khung
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="h-8 border border-line-input bg-white px-3 text-[12.5px] font-semibold text-brand-navy hover:bg-surface-soft"
              >
                Hủy
              </button>
            </div>
          </div>
          <p className="text-[11.5px] text-ink-muted">
            Chỉ hỗ trợ nhúng từ <strong>YouTube</strong>, <strong>Google Maps</strong> hoặc <strong>Facebook</strong> (dán link trực tiếp hoặc mã nhúng <code>&lt;iframe&gt;</code>).
          </p>
        </>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={url}
            onChange={(e) => onUrlChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onApply();
              }
              if (e.key === "Escape") {
                e.preventDefault();
                onCancel();
              }
            }}
            placeholder={placeholder}
            aria-label={placeholder}
            className="h-8 min-w-[220px] flex-1 border border-line-input bg-white px-2.5 text-[13px] focus:border-brand-primary focus:outline-none"
          />
          {mode === "image" && (
            <>
              <input
                type="text"
                value={alt}
                onChange={(e) => onAltChange(e.target.value)}
                placeholder="Chú thích ảnh"
                aria-label="Chú thích ảnh"
                className="h-8 w-44 border border-line-input bg-white px-2.5 text-[13px] focus:border-brand-primary focus:outline-none"
              />
              <label className="inline-flex h-8 cursor-pointer items-center gap-1 border border-line-input bg-white px-2.5 text-[12px] font-semibold text-brand-navy hover:border-brand-primary">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? "Đang tải..." : "Tải lên"}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onUploadImage(file);
                    e.target.value = "";
                  }}
                />
              </label>
              {onOpenLibrary && (
                <button
                  type="button"
                  onClick={onOpenLibrary}
                  className="inline-flex h-8 items-center gap-1 border border-line-input bg-white px-2.5 text-[12px] font-semibold text-brand-navy hover:border-brand-primary"
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  <span>Thư viện</span>
                </button>
              )}
            </>
          )}
          <button
            type="button"
            onClick={onApply}
            className="h-8 bg-brand-primary px-3 text-[12.5px] font-bold text-white hover:bg-brand-primary-hover"
          >
            Áp dụng
          </button>
          {mode === "link" && onRemoveLink && (
            <button
              type="button"
              onClick={onRemoveLink}
              className="h-8 border border-red-200 bg-white px-2.5 text-[12.5px] font-semibold text-red-600 hover:bg-red-50"
            >
              Gỡ liên kết
            </button>
          )}
          <button
            type="button"
            onClick={onCancel}
            className="h-8 border border-line-input bg-white px-3 text-[12.5px] font-semibold text-brand-navy hover:bg-surface-soft"
          >
            Hủy
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="text-[12px] font-semibold text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
