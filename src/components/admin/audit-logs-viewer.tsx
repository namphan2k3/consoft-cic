"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import type { AuditLog } from "@/features/audit-logs/schema";
import {
  AUDIT_ACTION_LABELS,
  AUDIT_ENTITY_LABELS,
  formatAdminDate,
  normalizeVietnameseText,
} from "@/lib/admin-labels";
import { downloadCsvFile } from "@/lib/csv";
import { AdminPageHeader } from "./admin-page-header";

const ACTION_BADGE_CLASSES: Record<string, string> = {
  CREATE: "border-emerald-200 bg-emerald-50 text-emerald-700",
  UPLOAD: "border-emerald-200 bg-emerald-50 text-emerald-700",
  UPDATE: "border-blue-200 bg-blue-50 text-blue-700",
  DELETE: "border-red-200 bg-red-50 text-red-700",
  LOGIN: "border-slate-200 bg-slate-100 text-slate-600",
  LOGOUT: "border-slate-200 bg-slate-100 text-slate-600",
};

function summarizeDetails(details: Record<string, unknown>): string {
  const candidates = ["name", "title", "fullName", "email", "sourcePath", "objectPath", "siteName"];
  for (const key of candidates) {
    const v = details[key];
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return "";
}

export function AuditLogsViewer({ initialLogs }: { initialLogs: AuditLog[] }) {
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [entityFilter, setEntityFilter] = useState("all");

  const filtered = useMemo(() => {
    const q = normalizeVietnameseText(search);
    return initialLogs.filter((log) => {
      if (actionFilter !== "all" && log.action !== actionFilter) return false;
      if (entityFilter !== "all" && log.entity !== entityFilter) return false;
      if (!q) return true;
      const summary = summarizeDetails(log.detailsJson);
      const entityLabel = AUDIT_ENTITY_LABELS[log.entity] ?? log.entity;
      return normalizeVietnameseText(`${log.actorEmail} ${entityLabel} ${summary}`).includes(q);
    });
  }, [initialLogs, search, actionFilter, entityFilter]);

  const handleExport = () => {
    downloadCsvFile(
      `lich-su-thao-tac-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Thời gian", "Nhân viên", "Hành động", "Phân hệ", "Nội dung"],
      filtered.map((log) => [
        formatAdminDate(log.createdAt, true),
        log.actorEmail,
        AUDIT_ACTION_LABELS[log.action] ?? log.action,
        AUDIT_ENTITY_LABELS[log.entity] ?? log.entity,
        summarizeDetails(log.detailsJson),
      ]),
    );
  };

  const actionOptions = Object.entries(AUDIT_ACTION_LABELS);
  const entityOptions = Object.entries(AUDIT_ENTITY_LABELS);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Lịch sử thao tác"
        description={`Theo dõi ai đã thêm, sửa, xóa hoặc đăng nhập gần đây (${filtered.length} bản ghi).`}
        actions={
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-10 items-center gap-1.5 border border-line-input bg-white px-4 text-[13px] font-semibold text-brand-navy hover:border-brand-primary hover:text-brand-primary"
          >
            <Download className="h-4 w-4" />
            <span>Xuất Excel (CSV)</span>
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-2 border border-line bg-white p-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo email hoặc tên nội dung..."
          className="h-9 min-w-[220px] flex-1 border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
        />
        <select
          aria-label="Lọc theo hành động"
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="h-9 appearance-auto border border-line-input bg-white px-3 text-[13px] text-brand-navy"
        >
          <option value="all">Tất cả hành động</option>
          {actionOptions.map(([val, label]) => (
            <option key={val} value={val}>{label}</option>
          ))}
        </select>
        <select
          aria-label="Lọc theo phân hệ"
          value={entityFilter}
          onChange={(e) => setEntityFilter(e.target.value)}
          className="h-9 appearance-auto border border-line-input bg-white px-3 text-[13px] text-brand-navy"
        >
          <option value="all">Tất cả phân hệ</option>
          {entityOptions.map(([val, label]) => (
            <option key={val} value={val}>{label}</option>
          ))}
        </select>
      </div>

      <div className="divide-y divide-line border border-line bg-white">
        {filtered.length === 0 ? (
          <p className="py-12 text-center text-[13.5px] text-ink-muted">
            Chưa có bản ghi nào khớp bộ lọc.
          </p>
        ) : (
          filtered.map((log) => {
            const actionLabel = AUDIT_ACTION_LABELS[log.action] ?? log.action;
            const entityLabel = AUDIT_ENTITY_LABELS[log.entity] ?? log.entity;
            const detail = summarizeDetails(log.detailsJson);
            const badgeCls = ACTION_BADGE_CLASSES[log.action] ?? ACTION_BADGE_CLASSES.LOGIN;
            return (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-[13px]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`border px-2 py-0.5 text-[11px] font-bold ${badgeCls}`}>
                      {actionLabel}
                    </span>
                    <span className="font-bold text-brand-navy">{entityLabel}</span>
                    {detail && (
                      <span className="truncate text-ink-body">— {detail}</span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[12px] text-ink-muted">
                    Thực hiện bởi: {log.actorEmail || "Hệ thống"}
                  </p>
                </div>
                <span className="shrink-0 text-[12px] text-ink-muted">
                  {formatAdminDate(log.createdAt, true)}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
