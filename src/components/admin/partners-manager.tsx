"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import type { ColumnDef } from "@tanstack/react-table";
import { ExternalLink, Handshake, Pencil, Plus, Trash2 } from "lucide-react";
import type { Partner } from "@/features/partners/schema";
import { normalizeVietnameseText } from "@/lib/admin-labels";
import { AdminConfirmDialog } from "./admin-confirm-dialog";
import { AdminDataTable } from "./admin-data-table";
import { AdminOrderInput } from "./admin-order-input";
import { AdminPageHeader } from "./admin-page-header";
import { AdminStatusToggle } from "./admin-status-badge";
import { useAdminToast } from "./admin-toast";
import { PartnerFormModal } from "./partner-form-modal";

export function PartnersManager({ initialPartners }: { initialPartners: Partner[] }) {
  const { showToast } = useAdminToast();
  const [items, setItems] = useState<Partner[]>(initialPartners);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Partner | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Partner | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = normalizeVietnameseText(search);
    return items
      .filter((p) => (statusFilter === "all" ? true : p.status === statusFilter))
      .filter((p) =>
        !q ? true : normalizeVietnameseText(`${p.name} ${p.websiteUrl}`).includes(q),
      );
  }, [items, search, statusFilter]);

  const patchPartner = async (
    item: Partner,
    patch: Partial<Pick<Partner, "status" | "sortOrder">>,
    msg: string,
  ) => {
    const prev = items;
    setBusyId(item.id);
    setItems((cur) => cur.map((x) => (x.id === item.id ? { ...x, ...patch } : x)));
    try {
      const res = await fetch(`/api/admin/partners/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = (await res.json()) as { ok?: boolean; item?: Partner; error?: string };
      if (!res.ok || !json.ok || !json.item) throw new Error(json.error ?? "Không thể cập nhật.");
      setItems((cur) => cur.map((x) => (x.id === item.id ? json.item! : x)));
      showToast(msg);
    } catch (err) {
      setItems(prev);
      showToast(err instanceof Error ? err.message : "Lỗi cập nhật đối tác.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/partners/${deleteTarget.id}`, { method: "DELETE" });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Không thể xóa đối tác.");
      setItems((cur) => cur.filter((x) => x.id !== deleteTarget.id));
      showToast(`Đã xóa "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Lỗi xóa đối tác.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const columns: ColumnDef<Partner, unknown>[] = [
    {
      accessorKey: "name",
      header: "Khách hàng / Đối tác",
      size: 44,
      cell: ({ row }) => {
        const p = row.original;
        return (
          <div className="flex items-center gap-3">
            <div className="relative flex h-11 w-20 shrink-0 items-center justify-center overflow-hidden border border-line bg-white p-1">
              {p.logoUrl ? (
                <Image src={p.logoUrl} alt={p.name} fill unoptimized className="object-contain p-1" />
              ) : (
                <Handshake className="h-4 w-4 text-ink-subtle" />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-brand-navy">{p.name}</p>
              {p.websiteUrl && (
                <a
                  href={p.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 truncate text-[12px] text-brand-primary hover:underline"
                >
                  <span className="truncate">{p.websiteUrl}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              )}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "sortOrder",
      header: "Thứ tự",
      size: 18,
      cell: ({ row }) => (
        <AdminOrderInput
          value={row.original.sortOrder}
          disabled={busyId === row.original.id}
          label={`Thứ tự ${row.original.name}`}
          onCommit={(nextOrder) =>
            void patchPartner(row.original, { sortOrder: nextOrder }, `Đã cập nhật thứ tự thành ${nextOrder}.`)
          }
        />
      ),
    },
    {
      accessorKey: "status",
      header: "Hiển thị",
      size: 20,
      cell: ({ row }) => (
        <AdminStatusToggle
          status={row.original.status}
          disabled={busyId === row.original.id}
          label={`Hiển thị ${row.original.name}`}
          onToggle={(next) =>
            void patchPartner(
              row.original,
              { status: next },
              `Đã chuyển "${row.original.name}" sang ${next === "published" ? "Đang hiển thị" : "Đang ẩn"}.`,
            )
          }
        />
      ),
    },
    {
      id: "actions",
      header: "Thao tác",
      enableSorting: false,
      size: 18,
      cell: ({ row }) => {
        const p = row.original;
        return (
          <div className="flex items-center gap-1">
            <button
              type="button"
              title="Sửa đối tác"
              aria-label={`Sửa ${p.name}`}
              onClick={() => {
                setEditing(p);
                setModalOpen(true);
              }}
              className="flex h-8 w-8 items-center justify-center border border-line text-brand-navy hover:border-brand-primary hover:text-brand-primary"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Xóa đối tác"
              aria-label={`Xóa ${p.name}`}
              onClick={() => setDeleteTarget(p)}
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
        title="Khách hàng & Đối tác"
        description={`Quản lý dải logo chạy ngang ở cuối mọi trang trên website (${items.length} đơn vị).`}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="btn-cic min-h-[40px] gap-1.5 px-4 py-2 text-[13px]"
          >
            <Plus className="h-4 w-4" />
            <span>Thêm đối tác</span>
          </button>
        }
      />

      <AdminDataTable
        data={filtered}
        columns={columns}
        pageSize={25}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tìm theo tên hoặc website..."
        toolbarExtra={
          <select
            aria-label="Lọc theo trạng thái"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | "published" | "draft")}
            className="h-9 appearance-auto border border-line-input bg-white px-2.5 text-[13px] text-brand-navy"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="published">Đang hiển thị</option>
            <option value="draft">Đang ẩn</option>
          </select>
        }
        renderMobileCard={(p) => (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-brand-navy">{p.name}</p>
              <AdminStatusToggle
                status={p.status}
                disabled={busyId === p.id}
                onToggle={(next) =>
                  void patchPartner(p, { status: next }, "Đã cập nhật trạng thái đối tác.")
                }
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <AdminOrderInput
                value={p.sortOrder}
                disabled={busyId === p.id}
                onCommit={(nextOrder) =>
                  void patchPartner(p, { sortOrder: nextOrder }, "Đã cập nhật thứ tự.")
                }
              />
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(p);
                    setModalOpen(true);
                  }}
                  className="inline-flex h-8 items-center gap-1 border border-line px-2.5 text-[12px] font-semibold text-brand-navy"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Sửa</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(p)}
                  className="inline-flex h-8 items-center gap-1 border border-line px-2.5 text-[12px] font-semibold text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Xóa</span>
                </button>
              </div>
            </div>
          </div>
        )}
      />

      <PartnerFormModal
        open={modalOpen}
        editing={editing}
        onClose={() => setModalOpen(false)}
        onSaved={(saved, isEdit) => {
          setItems((cur) => (isEdit ? cur.map((x) => (x.id === saved.id ? saved : x)) : [saved, ...cur]));
          showToast(isEdit ? "Đã cập nhật đối tác." : "Đã thêm đối tác mới.");
        }}
        onError={(msg) => showToast(msg, "error")}
      />

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa đối tác?"
        description={`Bạn chắc chắn muốn xóa "${deleteTarget?.name ?? ""}" khỏi danh sách logo?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
