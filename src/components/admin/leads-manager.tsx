"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Eye, Plus, Trash2 } from "lucide-react";
import type { Lead } from "@/features/leads/schema";
import {
  LEAD_STATUS_OPTIONS,
  LEAD_TYPE_LABELS,
  formatAdminDate,
  normalizeVietnameseText,
} from "@/lib/admin-labels";
import { downloadCsvFile } from "@/lib/csv";
import { AdminBulkActionBar } from "./admin-bulk-action-bar";
import { AdminDataTable } from "./admin-data-table";
import { AdminConfirmDialog } from "./admin-confirm-dialog";
import { AdminPageHeader } from "./admin-page-header";
import { useAdminToast } from "./admin-toast";
import { LeadFormModal } from "./lead-form-modal";
import { buildLeadColumns } from "./lead-table-columns";

export function LeadsManager({ initialLeads }: { initialLeads: Lead[] }) {
  const router = useRouter();
  const { showToast } = useAdminToast();
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | Lead["leadType"]>("all");
  const [filterStatus, setFilterStatus] = useState<"all" | Lead["status"]>("all");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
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
      router.refresh();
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
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteTarget.id);
        return next;
      });
      showToast(`Đã xóa yêu cầu của "${deleteTarget.fullName}".`);
      setDeleteTarget(null);
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi xóa dữ liệu.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const handleBulkStatus = async (status: Lead["status"]) => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    setBulkBusy(true);
    try {
      const res = await fetch("/api/admin/leads/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids, action: "set_status", status }),
      });
      const json = (await res.json()) as { ok?: boolean; affected?: number; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Không thể cập nhật hàng loạt.");
      const idSet = new Set(ids);
      setLeads((prev) => prev.map((l) => (idSet.has(l.id) ? { ...l, status } : l)));
      setSelectedIds(new Set());
      const label = LEAD_STATUS_OPTIONS.find((o) => o.value === status)?.label ?? status;
      showToast(`Đã chuyển ${json.affected ?? ids.length} yêu cầu sang "${label}".`);
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi cập nhật hàng loạt.", "error");
    } finally {
      setBulkBusy(false);
    }
  };

  const handleBulkDelete = async () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    setBulkBusy(true);
    try {
      const res = await fetch("/api/admin/leads/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids, action: "delete" }),
      });
      const json = (await res.json()) as { ok?: boolean; affected?: number; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Không thể xóa hàng loạt.");
      const idSet = new Set(ids);
      setLeads((prev) => prev.filter((l) => !idSet.has(l.id)));
      setSelectedIds(new Set());
      setBulkDeleteOpen(false);
      showToast(`Đã xóa ${json.affected ?? ids.length} yêu cầu khách hàng.`);
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi xóa hàng loạt.", "error");
    } finally {
      setBulkBusy(false);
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

  const handleOpenLead = (lead: Lead) => {
    if (lead.status === "new") {
      const updated = { ...lead, status: "processing" as const };
      setEditingLead(updated);
      setModalOpen(true);
      void handleQuickStatus(
        lead,
        "processing",
      );
      return;
    }
    setEditingLead(lead);
    setModalOpen(true);
  };

  const columns = buildLeadColumns({
    patchingId,
    onQuickStatus: (lead, nextStatus) => void handleQuickStatus(lead, nextStatus),
    onEdit: handleOpenLead,
    onDelete: (lead) => setDeleteTarget(lead),
  });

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
        getRowId={(l) => l.id}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        bulkBar={
          <AdminBulkActionBar
            selectedCount={selectedIds.size}
            busy={bulkBusy}
            onClear={() => setSelectedIds(new Set())}
            actions={[
              { label: "Đang xử lý", onClick: () => void handleBulkStatus("processing") },
              { label: "Hoàn thành", onClick: () => void handleBulkStatus("done") },
              { label: "Thư rác", onClick: () => void handleBulkStatus("spam") },
              { label: "Xóa đã chọn", danger: true, onClick: () => setBulkDeleteOpen(true) },
            ]}
          />
        }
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
                  onClick={() => handleOpenLead(l)}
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
          router.refresh();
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

      <AdminConfirmDialog
        open={bulkDeleteOpen}
        title={`Xóa ${selectedIds.size} yêu cầu đã chọn?`}
        description="Toàn bộ các yêu cầu đang chọn sẽ bị xóa vĩnh viễn và không thể hoàn tác."
        busy={bulkBusy}
        onCancel={() => setBulkDeleteOpen(false)}
        onConfirm={() => void handleBulkDelete()}
      />
    </div>
  );
}
