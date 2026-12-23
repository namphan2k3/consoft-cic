"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { FolderOpen, ImageIcon, Trash2, Upload } from "lucide-react";
import { AdminMediaLibraryModal } from "./admin-media-library-modal";

interface AdminImageFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  helperText?: string;
  compact?: boolean;
  onUploadError?: (msg: string) => void;
}

export function AdminImageField({
  label,
  value,
  onChange,
  folder = "general",
  helperText = "Chọn từ thư viện, dán đường dẫn có sẵn hoặc tải ảnh mới lên (JPG, PNG, WebP, GIF).",
  compact = false,
  onUploadError,
}: AdminImageFieldProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);

  const handleFile = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const json = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !json.ok || !json.url) {
        onUploadError?.(json.error ?? "Không thể tải ảnh lên.");
        return;
      }
      onChange(json.url);
    } catch {
      onUploadError?.("Không thể tải ảnh lên. Vui lòng thử lại.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-[12.5px] font-bold text-brand-navy">{label}</label>
      <div className={compact ? "flex flex-col gap-2.5" : "flex flex-col gap-3 sm:flex-row sm:items-start"}>
        <div
          className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-line bg-surface-soft ${
            compact ? "h-32 w-full" : "h-24 w-36"
          }`}
        >
          {value ? (
            <Image
              src={value}
              alt={label}
              fill
              unoptimized
              className="object-contain p-1"
            />
          ) : (
            <ImageIcon className="h-7 w-7 text-ink-subtle" />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/uploads/..."
            className="h-9 w-full border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.gif"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFile(file);
              }}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="inline-flex h-8 items-center gap-1.5 border border-line-input bg-white px-3 text-[12px] font-semibold text-brand-navy hover:border-brand-primary hover:text-brand-primary disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? "Đang tải..." : "Tải ảnh lên"}</span>
            </button>
            <button
              type="button"
              onClick={() => setLibraryOpen(true)}
              className="inline-flex h-8 items-center gap-1.5 border border-line-input bg-white px-3 text-[12px] font-semibold text-brand-navy hover:border-brand-primary hover:text-brand-primary"
            >
              <FolderOpen className="h-3.5 w-3.5" />
              <span>Chọn thư viện</span>
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="inline-flex h-8 items-center gap-1 border border-line px-2.5 text-[12px] font-semibold text-red-600 hover:border-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Xóa ảnh</span>
              </button>
            )}
          </div>
          {helperText && <p className="text-[11.5px] text-ink-muted">{helperText}</p>}
        </div>
      </div>

      <AdminMediaLibraryModal
        open={libraryOpen}
        folder={folder}
        onClose={() => setLibraryOpen(false)}
        onSelect={onChange}
      />
    </div>
  );
}
