"use client";

import { useState } from "react";
import { FileText, Plus, Trash2, Upload } from "lucide-react";
import type { ProductDocument } from "@/features/products/schema";

interface ProductDocumentsEditorProps {
  label: string;
  items: ProductDocument[];
  onChange: (next: ProductDocument[]) => void;
  onUploadError?: (msg: string) => void;
}

export function ProductDocumentsEditor({
  label,
  items,
  onChange,
  onUploadError,
}: ProductDocumentsEditorProps) {
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);

  const addRow = () => {
    onChange([...items, { filename: "", url: "", type: "pdf" }]);
  };

  const updateRow = (index: number, patch: Partial<ProductDocument>) => {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const removeRow = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const handleUploadRowFile = async (index: number, file: File) => {
    setUploadingIdx(index);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "documents");
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const json = (await res.json()) as { ok?: boolean; url?: string; error?: string };
      if (!res.ok || !json.ok || !json.url) {
        onUploadError?.(json.error ?? "Không thể tải tệp tài liệu lên.");
        return;
      }
      const current = items[index];
      const detectedType: ProductDocument["type"] = file.name.toLowerCase().endsWith(".pdf")
        ? "pdf"
        : "image";
      updateRow(index, {
        url: json.url,
        filename: current?.filename.trim() ? current.filename : file.name,
        type: detectedType,
      });
    } catch {
      onUploadError?.("Lỗi kết nối khi tải tệp tài liệu.");
    } finally {
      setUploadingIdx(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex items-center gap-1.5 text-[13px] font-bold text-brand-navy">
          <FileText className="h-4 w-4 text-brand-primary" />
          <span>{label}</span>
        </label>
        <button
          type="button"
          onClick={addRow}
          className="inline-flex h-8 items-center gap-1 border border-line-input bg-white px-2.5 text-[12px] font-semibold text-brand-navy hover:border-brand-primary hover:text-brand-primary"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Thêm tài liệu</span>
        </button>
      </div>

      {items.length === 0 ? (
        <p className="border border-dashed border-line bg-surface-soft px-4 py-5 text-center text-[13px] text-ink-muted">
          Chưa có tài liệu nào. Bấm &ldquo;Thêm tài liệu&rdquo; để bổ sung file PDF, ảnh brochure hoặc tệp đính kèm.
        </p>
      ) : (
        <div className="space-y-2.5">
          {items.map((doc, idx) => (
            <div
              key={idx}
              className="grid gap-2 border border-line bg-surface-soft p-3 sm:grid-cols-[1fr_1.4fr_auto_110px_36px] sm:items-center"
            >
              <input
                type="text"
                value={doc.filename}
                onChange={(e) => updateRow(idx, { filename: e.target.value })}
                placeholder="Tên tài liệu (VD: Brochure SAP2000)"
                aria-label="Tên tài liệu"
                className="h-9 border border-line-input bg-white px-2.5 text-[13px] focus:border-brand-primary focus:outline-none"
              />
              <input
                type="text"
                value={doc.url}
                onChange={(e) => updateRow(idx, { url: e.target.value })}
                placeholder="Đường dẫn (/uploads/... hoặc https://...)"
                aria-label="Đường dẫn tài liệu"
                className="h-9 border border-line-input bg-white px-2.5 text-[13px] focus:border-brand-primary focus:outline-none"
              />
              <label className="inline-flex h-9 cursor-pointer items-center justify-center gap-1 border border-line-input bg-white px-2.5 text-[12px] font-semibold text-brand-navy hover:border-brand-primary hover:text-brand-primary">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploadingIdx === idx ? "Đang tải..." : "Tải tệp"}</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp,.gif"
                  className="hidden"
                  disabled={uploadingIdx !== null}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleUploadRowFile(idx, file);
                    e.target.value = "";
                  }}
                />
              </label>
              <select
                value={doc.type}
                onChange={(e) =>
                  updateRow(idx, { type: e.target.value as ProductDocument["type"] })
                }
                aria-label="Loại tài liệu"
                className="h-9 appearance-auto border border-line-input bg-white px-2 text-[12.5px] font-semibold text-brand-navy"
              >
                <option value="pdf">PDF</option>
                <option value="image">Hình ảnh</option>
                <option value="file">Tệp khác</option>
              </select>
              <button
                type="button"
                title="Xóa tài liệu"
                aria-label="Xóa tài liệu"
                onClick={() => removeRow(idx)}
                className="flex h-9 w-9 items-center justify-center border border-line bg-white text-red-600 hover:border-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
