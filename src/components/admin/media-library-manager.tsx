"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Copy, FileText, ImageIcon, Search, Trash2, Upload } from "lucide-react";
import type { LegacyMediaItem, MediaAsset } from "@/features/media/schema";
import { formatFileSize, normalizeVietnameseText } from "@/lib/admin-labels";
import { AdminConfirmDialog } from "./admin-confirm-dialog";
import { AdminPageHeader } from "./admin-page-header";
import { useAdminToast } from "./admin-toast";

interface MediaLibraryManagerProps {
  initialUploaded: MediaAsset[];
  initialLegacy: LegacyMediaItem[];
  storageMode: "supabase" | "local";
}

export function MediaLibraryManager({
  initialUploaded,
  initialLegacy,
  storageMode,
}: MediaLibraryManagerProps) {
  const { showToast } = useAdminToast();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [tab, setTab] = useState<"uploaded" | "legacy">("uploaded");
  const [uploaded, setUploaded] = useState<MediaAsset[]>(initialUploaded);
  const [folder, setFolder] = useState("general");
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const json = (await res.json()) as { ok?: boolean; item?: MediaAsset; error?: string };
      if (!res.ok || !json.ok || !json.item) {
        showToast(json.error ?? "Không thể tải tệp lên.", "error");
        return;
      }
      setUploaded((prev) => [json.item!, ...prev]);
      setTab("uploaded");
      showToast("Đã tải tệp lên thư viện thành công.");
    } catch {
      showToast("Lỗi kết nối khi tải tệp lên.", "error");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast("Đã sao chép đường dẫn ảnh.");
    } catch {
      showToast("Không thể tự động sao chép đường dẫn.", "error");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/media/${deleteTarget.id}`, { method: "DELETE" });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Không thể xóa tệp.");
      setUploaded((cur) => cur.filter((x) => x.id !== deleteTarget.id));
      showToast("Đã xóa tệp khỏi thư viện.");
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi xóa tệp.", "error");
    } finally {
      setDeleting(false);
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
    return initialLegacy.filter((l) =>
      !q ? true : normalizeVietnameseText(`${l.folder}/${l.filename}`).includes(q),
    );
  }, [initialLegacy, search]);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Thư viện ảnh"
        description={
          storageMode === "supabase"
            ? "Quản lý hình ảnh và tài liệu đã tải lên kho lưu trữ trực tuyến."
            : "Quản lý hình ảnh tải lên mới và duyệt kho ảnh có sẵn trên website."
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Thư mục lưu ảnh"
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
              className="h-10 appearance-auto border border-line-input bg-white px-3 text-[13px] text-brand-navy"
            >
              <option value="general">Thư mục chung</option>
              <option value="products">Sản phẩm</option>
              <option value="articles">Tin tức</option>
              <option value="banners">Banner &amp; Slide</option>
              <option value="partners">Đối tác</option>
            </select>
            <input
              ref={fileRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.gif,.pdf"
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
              className="btn-cic min-h-[40px] gap-1.5 px-4 py-2 text-[13px] disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              <span>{uploading ? "Đang tải..." : "Tải tệp lên"}</span>
            </button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-white p-3">
        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setTab("uploaded")}
            className={`border px-3.5 py-1.5 text-[13px] font-semibold ${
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
            className={`border px-3.5 py-1.5 text-[13px] font-semibold ${
              tab === "legacy"
                ? "border-brand-primary bg-brand-primary-light text-brand-primary"
                : "border-line bg-white text-ink-body"
            }`}
          >
            Kho ảnh có sẵn ({initialLegacy.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên tệp..."
            className="h-9 w-full border border-line-input bg-white pl-9 pr-3 text-[13px] focus:border-brand-primary focus:outline-none"
          />
        </div>
      </div>

      {tab === "uploaded" ? (
        filteredUploaded.length === 0 ? (
          <div className="border border-dashed border-line bg-white py-14 text-center text-[13.5px] text-ink-muted">
            <ImageIcon className="mx-auto mb-2 h-9 w-9 text-ink-subtle" />
            Chưa có tệp nào được tải lên. Bấm &ldquo;Tải tệp lên&rdquo; ở góc trên phải để thêm mới.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {filteredUploaded.map((item) => (
              <div key={item.id} className="flex flex-col border border-line bg-white">
                <div className="relative flex h-36 w-full items-center justify-center bg-surface-soft">
                  {item.mimeType.startsWith("image/") ? (
                    <Image src={item.publicUrl} alt={item.objectPath} fill unoptimized className="object-contain p-2" />
                  ) : (
                    <FileText className="h-10 w-10 text-brand-primary" />
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between gap-2 p-3">
                  <div>
                    <p className="truncate text-[13px] font-bold text-brand-navy">
                      {item.objectPath.split("/").pop()}
                    </p>
                    <p className="text-[11.5px] text-ink-muted">
                      {formatFileSize(item.sizeBytes)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => void copyUrl(item.publicUrl)}
                      className="inline-flex h-8 flex-1 items-center justify-center gap-1 border border-line-input bg-white px-2 text-[12px] font-semibold text-brand-navy hover:border-brand-primary hover:text-brand-primary"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>Sao chép link</span>
                    </button>
                    <button
                      type="button"
                      title="Xóa tệp"
                      aria-label={`Xóa ${item.objectPath.split("/").pop()}`}
                      onClick={() => setDeleteTarget(item)}
                      className="flex h-8 w-8 items-center justify-center border border-line text-red-600 hover:border-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredLegacy.map((item) => (
            <div key={item.publicUrl} className="flex flex-col border border-line bg-white">
              <div className="relative h-36 w-full bg-surface-soft">
                <Image src={item.publicUrl} alt={item.filename} fill unoptimized className="object-contain p-2" />
              </div>
              <div className="flex flex-1 flex-col justify-between gap-2 p-3">
                <div>
                  <p className="truncate text-[13px] font-bold text-brand-navy">{item.filename}</p>
                  <p className="text-[11.5px] text-ink-muted">
                    {item.folder} · {formatFileSize(item.sizeBytes)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void copyUrl(item.publicUrl)}
                  className="inline-flex h-8 items-center justify-center gap-1 border border-line-input bg-white px-2 text-[12px] font-semibold text-brand-navy hover:border-brand-primary hover:text-brand-primary"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Sao chép link</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa tệp này?"
        description={`Bạn chắc chắn muốn xóa tệp "${deleteTarget?.objectPath.split("/").pop() ?? ""}"? Các bài viết đang dùng đường dẫn này có thể bị mất ảnh.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
