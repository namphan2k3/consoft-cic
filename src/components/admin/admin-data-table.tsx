"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { ChevronLeft, ChevronRight, ChevronsUpDown, Search } from "lucide-react";

interface AdminDataTableProps<T extends object> {
  data: T[];
  columns: ColumnDef<T, unknown>[];
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  toolbarExtra?: ReactNode;
  bulkBar?: ReactNode;
  getRowId?: (item: T) => string;
  selectedIds?: Set<string>;
  onSelectionChange?: (next: Set<string>) => void;
  renderMobileCard: (item: T) => ReactNode;
  pageSize?: number;
  emptyText?: string;
}

/**
 * Reusable CMS data table powered by @tanstack/react-table.
 * Automatically switches to stacked card layout below 960px (Zero Horizontal Scroll policy).
 */
export function AdminDataTable<T extends object>({
  data,
  columns,
  searchPlaceholder = "Tìm kiếm...",
  searchValue,
  onSearchChange,
  toolbarExtra,
  bulkBar,
  getRowId,
  selectedIds,
  onSelectionChange,
  renderMobileCard,
  pageSize = 15,
  emptyText = "Chưa có dữ liệu phù hợp.",
}: AdminDataTableProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const memoData = useMemo(() => data, [data]);
  const memoColumns = useMemo(() => columns, [columns]);

  const table = useReactTable({
    data: memoData,
    columns: memoColumns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
  });

  const rows = table.getRowModel().rows;
  const pageIndex = table.getState().pagination.pageIndex;
  const pageCount = Math.max(1, table.getPageCount());
  const selectable = Boolean(getRowId && selectedIds && onSelectionChange);
  const pageRowIds = selectable && getRowId ? rows.map((r) => getRowId(r.original)) : [];
  const allPageSelected =
    selectable && pageRowIds.length > 0 && pageRowIds.every((id) => selectedIds!.has(id));

  const toggleAllOnPage = () => {
    if (!onSelectionChange || !selectedIds) return;
    const next = new Set(selectedIds);
    if (allPageSelected) {
      for (const id of pageRowIds) next.delete(id);
    } else {
      for (const id of pageRowIds) next.add(id);
    }
    onSelectionChange(next);
  };

  const toggleRow = (id: string) => {
    if (!onSelectionChange || !selectedIds) return;
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onSelectionChange(next);
  };

  return (
    <div className="border border-line bg-white">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
        {onSearchChange !== undefined ? (
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              type="search"
              value={searchValue ?? ""}
              onChange={(e) => {
                onSearchChange(e.target.value);
                table.setPageIndex(0);
              }}
              placeholder={searchPlaceholder}
              className="h-9 w-full border border-line-input bg-white pl-9 pr-3 text-[13.5px] text-ink-primary placeholder:text-ink-subtle focus:border-brand-primary focus:outline-none"
            />
          </div>
        ) : (
          <div />
        )}
        {toolbarExtra && (
          <div className="flex flex-wrap items-center gap-2">{toolbarExtra}</div>
        )}
      </div>

      {/* Bulk Action Bar */}
      {bulkBar}

      {/* Desktop Table (>= 960px / lg) */}
      <div className="hidden lg:block">
        <table className="w-full table-fixed border-collapse text-left text-[13.5px]">
          <thead className="border-b border-line bg-surface-soft text-[11.5px] font-bold uppercase tracking-[0.04em] text-ink-muted">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {selectable && (
                  <th className="w-10 px-3 py-3 text-center">
                    <input
                      type="checkbox"
                      checked={allPageSelected}
                      onChange={toggleAllOnPage}
                      aria-label="Chọn tất cả trên trang"
                      className="h-4 w-4 accent-brand-primary"
                    />
                  </th>
                )}
                {hg.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  return (
                    <th
                      key={header.id}
                      style={
                        header.column.columnDef.size
                          ? { width: `${header.column.columnDef.size}%` }
                          : undefined
                      }
                      className="px-4 py-3"
                    >
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="inline-flex items-center gap-1 hover:text-brand-navy"
                        >
                          <span>
                            {flexRender(header.column.columnDef.header, header.getContext())}
                          </span>
                          <ChevronsUpDown className="h-3.5 w-3.5 opacity-50" />
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-line">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="px-4 py-10 text-center text-ink-muted"
                >
                  {emptyText}
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const rid = selectable && getRowId ? getRowId(row.original) : "";
                const isSelected = Boolean(rid && selectedIds?.has(rid));
                return (
                  <tr
                    key={row.id}
                    className={`transition-colors hover:bg-surface-soft/70 ${
                      isSelected ? "bg-brand-primary-light/50" : ""
                    }`}
                  >
                    {selectable && (
                      <td className="px-3 py-3 text-center align-top">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleRow(rid)}
                          aria-label={`Chọn dòng ${rid}`}
                          className="mt-0.5 h-4 w-4 accent-brand-primary"
                        />
                      </td>
                    )}
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3 align-top break-words">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Responsive Card View (< 960px / below lg — zero horizontal scroll) */}
      <div className="divide-y divide-line lg:hidden">
        {rows.length === 0 ? (
          <p className="px-4 py-10 text-center text-[13.5px] text-ink-muted">{emptyText}</p>
        ) : (
          rows.map((row) => {
            const rid = selectable && getRowId ? getRowId(row.original) : "";
            const isSelected = Boolean(rid && selectedIds?.has(rid));
            return (
              <div key={row.id} className={`p-4 ${isSelected ? "bg-brand-primary-light/40" : ""}`}>
                {selectable ? (
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleRow(rid)}
                      aria-label={`Chọn dòng ${rid}`}
                      className="mt-1 h-4 w-4 shrink-0 accent-brand-primary"
                    />
                    <div className="min-w-0 flex-1">{renderMobileCard(row.original)}</div>
                  </div>
                ) : (
                  renderMobileCard(row.original)
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface-soft px-4 py-3 text-[12.5px] text-ink-muted">
        <span>
          Hiển thị <strong>{rows.length}</strong> / <strong>{data.length}</strong> bản ghi · Trang{" "}
          <strong>{pageIndex + 1}</strong> / <strong>{pageCount}</strong>
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
            className="inline-flex h-8 items-center gap-1 border border-line-input bg-white px-2.5 font-semibold text-brand-navy hover:border-brand-primary hover:text-brand-primary disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Trước</span>
          </button>
          <button
            type="button"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
            className="inline-flex h-8 items-center gap-1 border border-line-input bg-white px-2.5 font-semibold text-brand-navy hover:border-brand-primary hover:text-brand-primary disabled:opacity-40"
          >
            <span>Sau</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
