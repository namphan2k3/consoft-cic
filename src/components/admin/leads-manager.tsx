"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Download, Eye, Plus, Trash2 } from "lucide-react";
import type { Lead } from "@/features/leads/schema";
import {
  LEAD_STATUS_OPTIONS,
  LEAD_TYPE_LABELS,
  formatAdminDate,
  normalizeVietnameseText,
} from "@/lib/admin-labels";
import { downloadCsvFile } from "@/lib/csv";
import { AdminDataTable } from "./admin-data-table";
import { AdminConfirmDialog } from "./admin-confirm-dialog";
import { AdminPageHeader } from "./admin-page-header";
import { useAdminToast } from "./admin-toast";
import { LeadFormModal } from "./lead-form-modal";

export function LeadsManager({ initialLeads }: { initialLeads: Lead[] }) {
  const { showToast } = useAdminToast();
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | Lead["leadType"]>("all");
  const [filterStatus, setFilterStatus] = useState<"all" | Lead["status"]>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [patchingId, setPatchingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = normalizeVietnameseText(search);
    return leads.filter((l) => {
      if (filterType !== "all" && l.leadType !== filterType) return false;
      if (filterStatus !== "all" && l.status !== filterStatus) return false;
      if (!q) return true;
      return normalizeVietnameseText(
        `${l.fullName} ${l.email} ${l.phone} ${l.company} ${l.subject} ${l.message}`,
      ).includes(q);
    });
  }, [leads, search, filterType, filterStatus]);

  const handleQuickStatus = async (lead: Lead, nextStatus: Lead["status"]) => {
    if (lead.status === nextStatus) return;
    const prevStatus = lead.status;
    setPatchingId(lead.id);
    setLeads((prev) =>
      prev.map((item) => (item.id === lead.id ? { ...item, status: nextStatus } : item)),
    );
    try {
      const res = await fetch(`/api/admin/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = (await res.json()) as { ok?: boolean; item?: Lead; error?: string };
      if (!res.ok || !json.ok || !json.item) {
        throw new Error(json.error ?? "Cập nhật trạng thái thất bại.");
      }
      setLeads((prev) => prev.map((item) => (item.id === lead.id ? json.item! : item)));
      showToast(`Đã chuyển trạng thái "${lead.fullName}" sang ${LEAD_STATUS_OPTIONS.find((o) => o.value === nextStatus)?.label}.`);
    } catch (err) {
      setLeads((prev) =>
        prev.map((item) => (item.id === lead.id ? { ...item, status: prevStatus } : item)),
      );
      showToast(err instanceof Error ? err.message : "Lỗi cập nhật trạng thái.", "error");
    } finally {
      setPatchingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/leads/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        throw new Error(json.error ?? "Không thể xóa yêu cầu.");
      }
      setLeads((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      showToast(`Đã xóa yêu cầu của "${deleteTarget.fullName}".`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi xóa dữ liệu.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = () => {
    downloadCsvFile(
      `yeu-cau-khach-hang-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Mã", "Loại", "Trạng thái", "Họ tên", "Email", "SĐT", "Công ty", "Tiêu đề", "Nội dung", "Ngày tạo"],
      filtered.map((l) => [
        l.id,
        LEAD_TYPE_LABELS[l.leadType],
        LEAD_STATUS_OPTIONS.find((o) => o.value === l.status)?.label ?? l.status,
        l.fullName,
        l.email,
        l.phone,
        l.company,
        l.subject,
        l.message,
        formatAdminDate(l.createdAt, true),
      ]),
    );
    showToast(`Đã xuất ${filtered.length} dòng ra file Excel (CSV).`);
  };

  const columns: ColumnDef<Lead, unknown>[] = [
    {
      accessorKey: "fullName",
      header: "Khách hàng",
      size: 27,
      cell: ({ row }) => {
        const l = row.original;
        return (
          <div>
            <p className="font-bold text-brand-navy">{l.fullName}</p>
            <p className="text-[12px] text-ink-muted">{l.email}</p>
            {l.phone && <p className="text-[12px] text-ink-body">{l.phone}</p>}
          </div>
        );
      },
    },
    {
      accessorKey: "subject",
      header: "Nội dung / Đơn vị",
      size: 28,
      cell: ({ row }) => {
        const l = row.original;
        return (
          <div className="space-y-0.5 text-[12.5px]">
            {l.company && <p className="font-semibold text-brand-navy">{l.company}</p>}
            {l.subject && <p className="line-clamp-1 font-medium text-ink-primary">{l.subject}</p>}
            <p className="line-clamp-2 text-ink-muted">{l.message || "—"}</p>
          </div>
        );
      },
    },
    {
      accessorKey: "leadType",
      header: "Loại",
      size: 11,
      cell: ({ row }) => (
        <span className="inline-block border border-line bg-surface-soft px-2 py-0.5 text-[11.5px] font-semibold text-brand-navy">
          {LEAD_TYPE_LABELS[row.original.leadType]}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Trạng thái",
      size: 14,
      cell: ({ row }) => {
        const l = row.original;
        return (
          <select
            aria-label={`Trạng thái của ${l.fullName}`}
            disabled={patchingId === l.id}
            value={l.status}
            onChange={(e) => handleQuickStatus(l, e.target.value as Lead["status"])}
            className="h-8 w-full appearance-auto border border-line-input bg-white px-2 text-[12.5px] font-semibold text-brand-navy focus:border-brand-primary focus:outline-none disabled:opacity-50"
          >
            {LEAD_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: "Ngày gửi",
      size: 10,
      cell: ({ row }) => (
        <span className="text-[12.5px] text-ink-muted">
          {formatAdminDate(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Thao tác",
      enableSorting: false,
      size: 10,
      cell: ({ row }) => {
        const l = row.original;
        return (
          <div className="flex items-center gap-1">
            <button
              type="button"
              title="Xem & Sửa"
              aria-label={`Sửa ${l.fullName}`}
              onClick={() => {
                setEditingLead(l);
                setModalOpen(true);
              }}
              className="flex h-8 w-8 items-center justify-center border border-line text-brand-navy hover:border-brand-primary hover:text-brand-primary"
            >
              <Eye className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Xóa"
              aria-label={`Xóa ${l.fullName}`}
              onClick={() => setDeleteTarget(l)}
              className="flex h-8 w-8 items-center justify-center border border-line text-red-600 hover:border-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Yêu cầu khách hàng"
        description={`Theo dõi toàn bộ liên hệ, đăng ký dùng thử và báo giá (${leads.length.toLocaleString("vi-VN")} yêu cầu).`}
        actions={
          <>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex h-10 items-center gap-1.5 border border-line-input bg-white px-3.5 text-[13px] font-semibold text-brand-navy hover:border-brand-primary hover:text-brand-primary"
            >
              <Download className="h-4 w-4" />
              <span>Xuất Excel (CSV)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingLead(null);
                setModalOpen(true);
              }}
              className="btn-cic min-h-[40px] gap-1.5 px-4 py-2 text-[13px]"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm mới</span>
            </button>
          </>
        }
      />

      <AdminDataTable
        data={filtered}
        columns={columns}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tìm theo tên, email, SĐT, công ty..."
        toolbarExtra={
          <>
            <select
              aria-label="Lọc theo loại"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as "all" | Lead["leadType"])}
              className="h-9 appearance-auto border border-line-input bg-white px-2.5 text-[13px] text-brand-navy focus:border-brand-primary focus:outline-none"
            >
              <option value="all">Tất cả loại</option>
              <option value="contact">Liên hệ</option>
              <option value="trial">Dùng thử</option>
              <option value="pricing">Báo giá</option>
            </select>
            <select
              aria-label="Lọc theo trạng thái"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as "all" | Lead["status"])}
              className="h-9 appearance-auto border border-line-input bg-white px-2.5 text-[13px] text-brand-navy focus:border-brand-primary focus:outline-none"
            >
              <option value="all">Tất cả trạng thái</option>
              {LEAD_STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </>
        }
        renderMobileCard={(l) => (
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-brand-navy">{l.fullName}</p>
                <p className="truncate text-[12px] text-ink-muted">{l.email}</p>
                {l.phone && <p className="text-[12px] text-ink-body">{l.phone}</p>}
              </div>
              <span className="shrink-0 border border-line bg-surface-soft px-2 py-0.5 text-[11px] font-semibold text-brand-navy">
                {LEAD_TYPE_LABELS[l.leadType]}
              </span>
            </div>
            {(l.subject || l.message) && (
              <p className="line-clamp-2 text-[12.5px] text-ink-body">
                {l.subject ? `${l.subject}: ` : ""}
                {l.message}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <select
                aria-label={`Trạng thái của ${l.fullName}`}
                disabled={patchingId === l.id}
                value={l.status}
                onChange={(e) => handleQuickStatus(l, e.target.value as Lead["status"])}
                className="h-8 appearance-auto border border-line-input bg-white px-2 text-[12px] font-semibold text-brand-navy"
              >
                {LEAD_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditingLead(l);
                    setModalOpen(true);
                  }}
                  className="inline-flex h-8 items-center gap-1 border border-line px-2.5 text-[12px] font-semibold text-brand-navy hover:border-brand-primary"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Sửa</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(l)}
                  className="inline-flex h-8 items-center gap-1 border border-line px-2.5 text-[12px] font-semibold text-red-600 hover:border-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Xóa</span>
                </button>
              </div>
            </div>
          </div>
        )}
      />

      <LeadFormModal
        open={modalOpen}
        editingLead={editingLead}
        onClose={() => setModalOpen(false)}
        onSaved={(saved, isEdit) => {
          setLeads((prev) =>
            isEdit
              ? prev.map((item) => (item.id === saved.id ? saved : item))
              : [saved, ...prev],
          );
          showToast(isEdit ? "Đã cập nhật yêu cầu tư vấn." : "Đã thêm yêu cầu tư vấn mới.");
        }}
        onError={(msg) => showToast(msg, "error")}
      />

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa yêu cầu khách hàng?"
        description={`Bạn chắc chắn muốn xóa yêu cầu của "${deleteTarget?.fullName ?? ""}"? Thao tác này không thể hoàn tác.`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
