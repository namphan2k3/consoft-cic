"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { RedirectRule } from "@/features/redirects/schema";
import { AdminModal } from "./admin-modal";

interface RedirectFormModalProps {
  open: boolean;
  editing: RedirectRule | null;
  onClose: () => void;
  onSaved: (item: RedirectRule, isEdit: boolean) => void;
  onError: (msg: string) => void;
}

const FORM_ID = "admin-redirect-form";

export function RedirectFormModal({
  open,
  editing,
  onClose,
  onSaved,
  onError,
}: RedirectFormModalProps) {
  const isEdit = Boolean(editing);
  const [sourcePath, setSourcePath] = useState("");
  const [destinationPath, setDestinationPath] = useState("");
  const [statusCode, setStatusCode] = useState(308);
  const [isActive, setIsActive] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setSourcePath(editing.sourcePath);
      setDestinationPath(editing.destinationPath);
      setStatusCode(editing.statusCode);
      setIsActive(editing.isActive);
    } else {
      setSourcePath("");
      setDestinationPath("");
      setStatusCode(308);
      setIsActive(true);
    }
  }, [open, editing]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = { sourcePath, destinationPath, statusCode: Number(statusCode), isActive };
      const url = editing ? `/api/admin/redirects/${editing.id}` : "/api/admin/redirects";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok?: boolean; item?: RedirectRule; error?: string };
      if (!res.ok || !json.ok || !json.item) {
        onError(json.error ?? "Không thể lưu quy tắc chuyển hướng.");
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

  return (
    <AdminModal
      open={open}
      title={isEdit ? "Sửa quy tắc chuyển hướng" : "Thêm chuyển hướng mới"}
      maxWidthClass="max-w-lg"
      busy={busy}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="h-10 border border-line-input bg-white px-4 text-[13.5px] font-semibold text-brand-navy hover:bg-surface-soft"
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            form={FORM_ID}
            disabled={busy}
            className="btn-cic min-h-[40px] px-5 py-2 text-[13.5px] disabled:opacity-50"
          >
            {busy ? "Đang lưu..." : isEdit ? "Lưu thay đổi" : "Thêm quy tắc"}
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            Đường dẫn cũ *
          </label>
          <input
            type="text"
            required
            value={sourcePath}
            onChange={(e) => setSourcePath(e.target.value)}
            placeholder="/duong-dan-cu.html"
            className="h-9 w-full border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            Chuyển tới đường dẫn mới *
          </label>
          <input
            type="text"
            required
            value={destinationPath}
            onChange={(e) => setDestinationPath(e.target.value)}
            placeholder="/san-pham hoặc https://..."
            className="h-9 w-full border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              Loại chuyển hướng
            </label>
            <select
              value={statusCode}
              onChange={(e) => setStatusCode(Number(e.target.value))}
              className="h-9 w-full appearance-auto border border-line-input bg-white px-3 text-[13px] text-brand-navy"
            >
              <option value={308}>Vĩnh viễn (308)</option>
              <option value={301}>Vĩnh viễn (301)</option>
              <option value={302}>Tạm thời (302)</option>
            </select>
          </div>
          <label className="mt-6 flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-brand-navy">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-brand-primary"
            />
            <span>Đang bật</span>
          </label>
        </div>
      </form>
    </AdminModal>
  );
}
