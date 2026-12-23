"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Partner } from "@/features/partners/schema";
import { AdminImageField } from "./admin-image-field";
import { AdminModal } from "./admin-modal";

interface PartnerFormModalProps {
  open: boolean;
  editing: Partner | null;
  onClose: () => void;
  onSaved: (item: Partner, isEdit: boolean) => void;
  onError: (msg: string) => void;
}

const FORM_ID = "admin-partner-form";

export function PartnerFormModal({
  open,
  editing,
  onClose,
  onSaved,
  onError,
}: PartnerFormModalProps) {
  const isEdit = Boolean(editing);
  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [sortOrder, setSortOrder] = useState(100);
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setName(editing.name);
      setLogoUrl(editing.logoUrl);
      setWebsiteUrl(editing.websiteUrl);
      setSortOrder(editing.sortOrder);
      setStatus(editing.status);
    } else {
      setName("");
      setLogoUrl("");
      setWebsiteUrl("");
      setSortOrder(100);
      setStatus("published");
    }
  }, [open, editing]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        name,
        logoUrl,
        websiteUrl,
        sortOrder: Number(sortOrder) || 0,
        status,
      };
      const url = editing ? `/api/admin/partners/${editing.id}` : "/api/admin/partners";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok?: boolean; item?: Partner; error?: string };
      if (!res.ok || !json.ok || !json.item) {
        onError(json.error ?? "Không thể lưu khách hàng / đối tác.");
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
      title={isEdit ? `Sửa đối tác: ${editing?.name ?? ""}` : "Thêm khách hàng / đối tác"}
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
            {busy ? "Đang lưu..." : isEdit ? "Lưu thay đổi" : "Thêm đối tác"}
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            Tên khách hàng / đối tác *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="VD: Tập đoàn Đèo Cả"
            className="h-9 w-full border border-line-input bg-white px-3 text-[13.5px] focus:border-brand-primary focus:outline-none"
          />
        </div>

        <AdminImageField
          label="Logo *"
          value={logoUrl}
          onChange={setLogoUrl}
          folder="partners"
          onUploadError={onError}
        />

        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            Website (tùy chọn)
          </label>
          <input
            type="text"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            placeholder="https://..."
            className="h-9 w-full border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              Thứ tự hiển thị
            </label>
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
            <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
              Trạng thái
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as "published" | "draft")}
              className="h-9 w-full appearance-auto border border-line-input bg-white px-3 text-[13px] font-semibold text-brand-navy"
            >
              <option value="published">Đang hiển thị</option>
              <option value="draft">Đang ẩn</option>
            </select>
          </div>
        </div>
      </form>
    </AdminModal>
  );
}
