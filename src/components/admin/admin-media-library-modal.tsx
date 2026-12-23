"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ImageIcon, Search, Upload } from "lucide-react";
import type { LegacyMediaItem, MediaAsset } from "@/features/media/schema";
import { formatFileSize, normalizeVietnameseText } from "@/lib/admin-labels";
import { AdminModal } from "./admin-modal";

interface AdminMediaLibraryModalProps {
  open: boolean;
  folder?: string;
  onClose: () => void;
  onSelect: (url: string) => void;
}

export function AdminMediaLibraryModal({
  open,
  folder = "general",
  onClose,
  onSelect,
}: AdminMediaLibraryModalProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [tab, setTab] = useState<"uploaded" | "legacy">("uploaded");
  const [uploaded, setUploaded] = useState<MediaAsset[]>([]);
  const [legacyFiles, setLegacyFiles] = useState<LegacyMediaItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setSearch("");
    setLoading(true);
    fetch("/api/admin/media")
      .then((r) => r.json())
      .then((json: { ok?: boolean; uploaded?: MediaAsset[]; legacyFiles?: LegacyMediaItem[] }) => {
        if (json.ok) {
          const ups = json.uploaded ?? [];
          setUploaded(ups);
          setLegacyFiles(json.legacyFiles ?? []);
          if (ups.length === 0) setTab("legacy");
        }
      })
      .catch(() => setError("Không thể tải thư viện ảnh."))
      .finally(() => setLoading(false));
  }, [open]);

  const handleUpload = async (file: File) => {
    setError("");
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const json = (await res.json()) as { ok?: boolean; item?: MediaAsset; error?: string };
      if (!res.ok || !json.ok || !json.item) {
        setError(json.error ?? "Không thể tải tệp lên.");
        return;
      }
      setUploaded((prev) => [json.item!, ...prev]);
      setTab("uploaded");
    } catch {
      setError("Lỗi kết nối khi tải tệp.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const filteredUploaded = useMemo(() => {
    const q = normalizeVietnameseText(search);
    return uploaded.filter((u) =>
      !q ? true : normalizeVietnameseText(u.objectPath).includes(q),
    );
  }, [uploaded, search]);

  const filteredLegacy = useMemo(() => {
    const q = normalizeVietnameseText(search);
    return legacyFiles.filter((l) =>
      !q ? true : normalizeVietnameseText(`${l.folder}/${l.filename}`).includes(q),
    );
  }, [legacyFiles, search]);

  return (
    <AdminModal
      open={open}
      title="Chọn ảnh từ thư viện"
      subtitle="Bấm vào một ảnh để chèn trực tiếp vào nội dung đang chỉnh sửa."
      maxWidthClass="max-w-4xl"
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => setTab("uploaded")}
              className={`border px-3 py-1.5 text-[12.5px] font-semibold ${
                tab === "uploaded"
                  ? "border-brand-primary bg-brand-primary-light text-brand-primary"
                  : "border-line bg-white text-ink-body"
              }`}
            >
              Ảnh đã tải lên ({uploaded.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("legacy")}
              className={`border px-3 py-1.5 text-[12.5px] font-semibold ${
                tab === "legacy"
                  ? "border-brand-primary bg-brand-primary-light text-brand-primary"
                  : "border-line bg-white text-ink-body"
              }`}
            >
              Kho ảnh có sẵn ({legacyFiles.length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.gif"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleUpload(file);
              }}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="btn-cic min-h-[36px] gap-1.5 px-3 py-1.5 text-[12.5px] disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? "Đang tải..." : "Tải ảnh mới"}</span>
            </button>
          </div>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên tệp ảnh..."
            className="h-9 w-full border border-line-input bg-white pl-9 pr-3 text-[13px] focus:border-brand-primary focus:outline-none"
          />
        </div>

        {error && (
          <p className="border border-red-200 bg-red-50 px-3 py-2 text-[12.5px] text-red-700">
            {error}
          </p>
        )}

        {loading ? (
          <p className="py-12 text-center text-[13.5px] text-ink-muted">Đang tải thư viện ảnh...</p>
        ) : tab === "uploaded" ? (
          filteredUploaded.length === 0 ? (
            <div className="border border-dashed border-line bg-surface-soft py-12 text-center text-[13px] text-ink-muted">
              <ImageIcon className="mx-auto mb-2 h-8 w-8 text-ink-subtle" />
              Chưa có ảnh nào được tải lên.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {filteredUploaded
                .filter((u) => u.mimeType.startsWith("image/"))
                .map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelect(item.publicUrl);
                      onClose();
                    }}
                    className="group flex flex-col overflow-hidden border border-line bg-white text-left transition-colors hover:border-brand-primary"
                  >
                    <div className="relative h-24 w-full bg-surface-soft">
                      <Image src={item.publicUrl} alt={item.objectPath} fill unoptimized className="object-contain p-1" />
                    </div>
                    <div className="p-2">
                      <p className="truncate text-[11.5px] font-semibold text-brand-navy group-hover:text-brand-primary">
                        {item.objectPath.split("/").pop()}
                      </p>
                      <p className="text-[11px] text-ink-muted">{formatFileSize(item.sizeBytes)}</p>
                    </div>
                  </button>
                ))}
            </div>
          )
        ) : (
          <div className="grid max-h-[380px] grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-4">
            {filteredLegacy.map((item) => (
              <button
                key={item.publicUrl}
                type="button"
                onClick={() => {
                  onSelect(item.publicUrl);
                  onClose();
                }}
                className="group flex flex-col overflow-hidden border border-line bg-white text-left transition-colors hover:border-brand-primary"
              >
                <div className="relative h-24 w-full bg-surface-soft">
                  <Image src={item.publicUrl} alt={item.filename} fill unoptimized className="object-contain p-1" />
                </div>
                <div className="p-2">
                  <p className="truncate text-[11.5px] font-semibold text-brand-navy group-hover:text-brand-primary">
                    {item.filename}
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    {item.folder} · {formatFileSize(item.sizeBytes)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </AdminModal>
  );
}
