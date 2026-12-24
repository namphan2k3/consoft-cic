"use client";

import { useState } from "react";
import { Check, ChevronDown, ChevronUp, Minus, Shield } from "lucide-react";
import {
  ADMIN_ROLE_GUIDE,
  ADMIN_ROLE_MATRIX_ROWS,
  type AdminRoleValue,
} from "@/lib/admin-labels";

const ROLE_ORDER: AdminRoleValue[] = ["sales", "editor", "super_admin"];

const ROLE_ACCENT: Record<AdminRoleValue, string> = {
  sales: "border-t-slate-400",
  editor: "border-t-blue-600",
  super_admin: "border-t-brand-primary",
};

export function RolePermissionsGuide() {
  const [showMatrix, setShowMatrix] = useState(false);

  return (
    <section className="border border-line bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <div>
          <h2 className="text-[14.5px] font-bold text-brand-navy">
            Phạm vi quyền của từng vai trò
          </h2>
          <p className="text-[12.5px] text-ink-muted">
            Chọn đúng vai trò để nhân sự truy cập đúng chức năng cần làm việc. Thay đổi quyền hoặc khóa tài khoản có hiệu lực ngay lập tức.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowMatrix((cur) => !cur)}
          aria-expanded={showMatrix}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 border border-line-input bg-white px-3 text-[12px] font-semibold text-brand-navy transition-colors hover:border-brand-primary hover:text-brand-primary"
        >
          <span>
            {showMatrix
              ? "Thu gọn bảng chi tiết"
              : "Xem bảng chi tiết từng chức năng"}
          </span>
          {showMatrix ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      <div className="grid gap-3 p-4 md:grid-cols-3">
        {ROLE_ORDER.map((role) => {
          const info = ADMIN_ROLE_GUIDE[role];
          return (
            <div
              key={role}
              className={`border border-t-[3px] border-line bg-surface-soft p-3.5 ${ROLE_ACCENT[role]}`}
            >
              <div className="flex items-center gap-1.5">
                <Shield className="h-4 w-4 shrink-0 text-brand-primary" />
                <h3 className="text-[13.5px] font-bold text-brand-navy">
                  {info.label}
                </h3>
              </div>
              <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">
                {info.shortDesc}
              </p>
              <ul className="mt-2.5 space-y-1 text-[12px] text-ink-body">
                {info.allowedAreas.map((area) => (
                  <li key={area} className="flex items-start gap-1.5">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
              {info.restrictedAreas.length > 0 && (
                <ul className="mt-2 space-y-1 border-t border-line pt-2 text-[11.5px] text-ink-muted">
                  {info.restrictedAreas.map((area) => (
                    <li key={area} className="flex items-start gap-1.5">
                      <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>Không truy cập: {area}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      {showMatrix && (
        <div className="overflow-x-auto border-t border-line">
          <table className="w-full min-w-[560px] text-left text-[12.5px]">
            <thead className="bg-surface-soft text-brand-navy">
              <tr className="border-b border-line">
                <th className="px-4 py-2.5 font-bold">Chức năng quản trị</th>
                {ROLE_ORDER.map((role) => (
                  <th key={role} className="px-3 py-2.5 text-center font-bold">
                    {ADMIN_ROLE_GUIDE[role].label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {ADMIN_ROLE_MATRIX_ROWS.map((row) => (
                <tr key={row.area} className="hover:bg-surface-soft/70">
                  <td className="px-4 py-2 text-ink-body">{row.area}</td>
                  {ROLE_ORDER.map((role) => (
                    <td key={role} className="px-3 py-2 text-center">
                      {row[role] ? (
                        <span
                          className="inline-flex items-center justify-center text-emerald-600"
                          title="Được phép truy cập"
                        >
                          <Check className="h-4 w-4" />
                          <span className="sr-only">Có</span>
                        </span>
                      ) : (
                        <span
                          className="inline-flex items-center justify-center text-slate-300"
                          title="Không có quyền truy cập"
                        >
                          <Minus className="h-4 w-4" />
                          <span className="sr-only">Không</span>
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function RoleSelectionPreview({ role }: { role: AdminRoleValue }) {
  const info = ADMIN_ROLE_GUIDE[role];
  return (
    <div className="border border-line bg-surface-soft p-3 text-[12px]">
      <p className="font-bold text-brand-navy">
        Quyền của vai trò {info.label}
      </p>
      <p className="mt-0.5 text-ink-muted">{info.shortDesc}</p>
      <ul className="mt-2 space-y-1 text-ink-body">
        {info.allowedAreas.map((area) => (
          <li key={area} className="flex items-start gap-1.5">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span>{area}</span>
          </li>
        ))}
      </ul>
      {info.restrictedAreas.length > 0 && (
        <p className="mt-2 border-t border-line pt-2 text-[11.5px] text-ink-muted">
          <strong>Không được truy cập:</strong>{" "}
          {info.restrictedAreas.join("; ")}.
        </p>
      )}
    </div>
  );
}
