"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { Product, ProductFeature } from "@/features/products/schema";
import { AdminConfirmDialog } from "./admin-confirm-dialog";
import { AdminEditorHeader } from "./admin-editor-header";
import { AdminOrderInput } from "./admin-order-input";
import { AdminStatusToggle } from "./admin-status-badge";
import { useAdminToast } from "./admin-toast";
import { ProductFeatureForm } from "./product-feature-form";

interface ProductFeaturesPageProps {
  product: Product;
  initialFeatures: ProductFeature[];
}

export function ProductFeaturesPage({
  product,
  initialFeatures,
}: ProductFeaturesPageProps) {
  const { showToast } = useAdminToast();
  const [features, setFeatures] = useState<ProductFeature[]>(initialFeatures);
  const [editing, setEditing] = useState<ProductFeature | null | "new">(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProductFeature | null>(null);
  const [deleting, setDeleting] = useState(false);

  const patchFeature = async (
    feat: ProductFeature,
    patch: Partial<Pick<ProductFeature, "status" | "sortOrder">>,
    msg: string,
  ) => {
    const prev = features;
    setBusyId(feat.id);
    setFeatures((cur) =>
      cur.map((x) => (x.id === feat.id ? { ...x, ...patch } : x)),
    );
    try {
      const res = await fetch(
        `/api/admin/products/${product.id}/features/${feat.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        },
      );
      const json = (await res.json()) as {
        ok?: boolean;
        item?: ProductFeature;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.item) {
        throw new Error(json.error ?? "Không thể cập nhật mục tính năng.");
      }
      setFeatures((cur) =>
        cur
          .map((x) => (x.id === feat.id ? json.item! : x))
          .sort((a, b) => a.sortOrder - b.sortOrder),
      );
      showToast(msg);
    } catch (err) {
      setFeatures(prev);
      showToast(
        err instanceof Error ? err.message : "Lỗi cập nhật.",
        "error",
      );
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/products/${product.id}/features/${deleteTarget.id}`,
        { method: "DELETE" },
      );
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        throw new Error(json.error ?? "Không thể xóa mục tính năng.");
      }
      setFeatures((cur) => cur.filter((x) => x.id !== deleteTarget.id));
      showToast(`Đã xóa mục tính năng "${deleteTarget.title}".`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Lỗi xóa tính năng.",
        "error",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <AdminEditorHeader
        backHref="/admin/products"
        backLabel="Quay lại danh sách sản phẩm"
        title={`Các mục tính năng: ${product.name}`}
        subtitle="Hiển thị trong tab Tính năng trên trang chi tiết sản phẩm ngoài website."
        previewHref={`/san-pham/${product.categorySlug}/${product.slug}`}
        tabs={[
          {
            label: "Thông tin sản phẩm",
            href: `/admin/products/${product.id}`,
            active: false,
          },
          {
            label: "Các mục tính năng",
            href: `/admin/products/${product.id}/features`,
            active: true,
            count: features.length,
          },
        ]}
        actions={
          editing === null && features.length > 0 ? (
            <button
              type="button"
              onClick={() => setEditing("new")}
              className="btn-cic min-h-[40px] gap-1.5 px-4 py-2 text-[13.5px]"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm mục tính năng</span>
            </button>
          ) : undefined
        }
      />

      {editing !== null ? (
        <div className="border border-line bg-white p-5">
          <ProductFeatureForm
            productId={product.id}
            editing={editing === "new" ? null : editing}
            onCancel={() => setEditing(null)}
            onSaved={(saved, isEdit) => {
              setFeatures((cur) =>
                (isEdit
                  ? cur.map((x) => (x.id === saved.id ? saved : x))
                  : [...cur, saved]
                ).sort((a, b) => a.sortOrder - b.sortOrder),
              );
              setEditing(null);
              showToast(
                isEdit
                  ? "Đã cập nhật mục tính năng."
                  : "Đã thêm mục tính năng mới.",
              );
            }}
            onError={(msg) => showToast(msg, "error")}
          />
        </div>
      ) : features.length === 0 ? (
        <div className="border border-dashed border-line bg-white px-6 py-14 text-center">
          <p className="text-[14px] text-ink-muted">
            Sản phẩm này chưa có mục tính năng nào.
          </p>
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="btn-cic mt-4 min-h-[40px] gap-1.5 px-4 py-2 text-[13.5px]"
          >
            <Plus className="h-4 w-4" />
            <span>Thêm mục tính năng đầu tiên</span>
          </button>
        </div>
      ) : (
        <div className="divide-y divide-line border border-line bg-white">
          {features.map((feat) => (
            <div
              key={feat.id}
              className="flex flex-wrap items-center justify-between gap-3 p-4"
            >
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => setEditing(feat)}
                  className="text-left font-bold text-brand-navy transition-colors hover:text-brand-primary"
                >
                  {feat.title}
                </button>
                <p className="mt-0.5 text-[12.5px] text-ink-muted">
                  {feat.subTabs.length} ảnh phụ
                  {feat.enData.title ? ` · EN: ${feat.enData.title}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <AdminOrderInput
                  value={feat.sortOrder}
                  disabled={busyId === feat.id}
                  label={`Thứ tự ${feat.title}`}
                  onCommit={(nextOrder) =>
                    void patchFeature(
                      feat,
                      { sortOrder: nextOrder },
                      `Đã cập nhật thứ tự "${feat.title}".`,
                    )
                  }
                />
                <AdminStatusToggle
                  status={feat.status}
                  disabled={busyId === feat.id}
                  label={`Hiển thị ${feat.title}`}
                  onToggle={(next) =>
                    void patchFeature(
                      feat,
                      { status: next },
                      `Đã chuyển "${feat.title}" sang ${
                        next === "published" ? "Đang hiển thị" : "Đang ẩn"
                      }.`,
                    )
                  }
                />
                <button
                  type="button"
                  title="Sửa tính năng"
                  aria-label={`Sửa tính năng ${feat.title}`}
                  onClick={() => setEditing(feat)}
                  className="flex h-8 w-8 items-center justify-center border border-line text-brand-navy hover:border-brand-primary hover:text-brand-primary"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Xóa tính năng"
                  aria-label={`Xóa tính năng ${feat.title}`}
                  onClick={() => setDeleteTarget(feat)}
                  className="flex h-8 w-8 items-center justify-center border border-line text-red-600 hover:border-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa mục tính năng?"
        description={`Bạn chắc chắn muốn xóa mục tính năng "${deleteTarget?.title ?? ""}"?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
