"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Eye, Trash2 } from "lucide-react";
import type { Lead } from "@/features/leads/schema";
import {
  LEAD_STATUS_OPTIONS,
  LEAD_TYPE_LABELS,
  formatAdminDate,
} from "@/lib/admin-labels";

interface BuildLeadColumnsParams {
  patchingId: string | null;
  onQuickStatus: (lead: Lead, nextStatus: Lead["status"]) => void;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
}

export function buildLeadColumns({
  patchingId,
  onQuickStatus,
  onEdit,
  onDelete,
}: BuildLeadColumnsParams): ColumnDef<Lead, unknown>[] {
  return [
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
            onChange={(e) => onQuickStatus(l, e.target.value as Lead["status"])}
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
              onClick={() => onEdit(l)}
              className="flex h-8 w-8 items-center justify-center border border-line text-brand-navy hover:border-brand-primary hover:text-brand-primary"
            >
              <Eye className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Xóa"
              aria-label={`Xóa ${l.fullName}`}
              onClick={() => onDelete(l)}
              className="flex h-8 w-8 items-center justify-center border border-line text-red-600 hover:border-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        );
      },
    },
  ];
}
