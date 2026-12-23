"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { Product, ProductFeature } from "@/features/products/schema";
import { AdminConfirmDialog } from "./admin-confirm-dialog";
import { AdminModal } from "./admin-modal";
import { AdminOrderInput } from "./admin-order-input";
import { AdminStatusToggle } from "./admin-status-badge";
import { ProductFeatureForm } from "./product-feature-form";

interface ProductFeaturesModalProps {
  product: Product | null;
  onClose: () => void;
  onNotify: (msg: string, variant?: "success" | "error") => void;
}

export function ProductFeaturesModal({
  product,
  onClose,
  onNotify,
}: ProductFeaturesModalProps) {
  const [features, setFeatures] = useState<ProductFeature[]>([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<ProductFeature | null | "new">(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProductFeature | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadFeatures = useCallback(async (productId: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/products/${productId}/features`);
      const json = (await res.json()) as { ok?: boolean; items?: ProductFeature[]; error?: string };
      if (!res.ok || !json.ok) {
        throw new Error(json.error ?? "Không thể tải danh sách tính năng.");
      }
      setFeatures(json.items ?? []);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Lỗi tải tính năng.", "error");
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    setEditing(null);
    if (product) {
      void loadFeatures(product.id);
    } else {
      setFeatures([]);
    }
  }, [product, loadFeatures]);

  const patchFeature = async (
    feat: ProductFeature,
    patch: Partial<Pick<ProductFeature, "status" | "sortOrder">>,
    msg: string,
  ) => {
    if (!product) return;
    const prev = features;
    setBusyId(feat.id);
    setFeatures((cur) => cur.map((x) => (x.id === feat.id ? { ...x, ...patch } : x)));
    try {
      const res = await fetch(`/api/admin/products/${product.id}/features/${feat.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = (await res.json()) as { ok?: boolean; item?: ProductFeature; error?: string };
      if (!res.ok || !json.ok || !json.item) {
        throw new Error(json.error ?? "Không thể cập nhật mục tính năng.");
      }
      setFeatures((cur) =>
        cur
          .map((x) => (x.id === feat.id ? json.item! : x))
          .sort((a, b) => a.sortOrder - b.sortOrder),
      );
      onNotify(msg);
    } catch (err) {
      setFeatures(prev);
      onNotify(err instanceof Error ? err.message : "Lỗi cập nhật.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!product || !deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${product.id}/features/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        throw new Error(json.error ?? "Không thể xóa mục tính năng.");
      }
      setFeatures((cur) => cur.filter((x) => x.id !== deleteTarget.id));
      onNotify(`Đã xóa mục tính năng "${deleteTarget.title}".`);
      setDeleteTarget(null);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Lỗi xóa tính năng.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <AdminModal
        open={Boolean(product)}
        title={`Các mục tính năng: ${product?.name ?? ""}`}
        subtitle="Hiển thị trong tab Tính năng trên trang chi tiết sản phẩm."
        maxWidthClass="max-w-4xl"
        onClose={onClose}
      >
        {product && editing !== null ? (
          <ProductFeatureForm
            productId={product.id}
            editing={editing === "new" ? null : editing}
            onCancel={() => setEditing(null)}
            onSaved={(saved, isEdit) => {
              setFeatures((cur) =>
                (isEdit ? cur.map((x) => (x.id === saved.id ? saved : x)) : [...cur, saved]).sort(
                  (a, b) => a.sortOrder - b.sortOrder,
                ),
              );
              setEditing(null);
              onNotify(isEdit ? "Đã cập nhật mục tính năng." : "Đã thêm mục tính năng mới.");
            }}
            onError={(msg) => onNotify(msg, "error")}
          />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[13.5px] text-ink-muted">
                Tổng cộng <strong>{features.length}</strong> mục tính năng.
              </p>
              <button
                type="button"
                onClick={() => setEditing("new")}
                className="btn-cic min-h-[38px] gap-1.5 px-4 py-1.5 text-[13px]"
              >
                <Plus className="h-4 w-4" />
                <span>Thêm mục tính năng</span>
              </button>
            </div>

            {loading ? (
              <p className="py-10 text-center text-[13.5px] text-ink-muted">
                Đang tải danh sách tính năng...
              </p>
            ) : features.length === 0 ? (
              <p className="border border-dashed border-line bg-surface-soft py-10 text-center text-[13.5px] text-ink-muted">
                Sản phẩm này chưa có mục tính năng nào.
              </p>
            ) : (
              <div className="divide-y divide-line border border-line bg-white">
                {features.map((feat) => (
                  <div
                    key={feat.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-brand-navy">{feat.title}</p>
                      <p className="text-[12px] text-ink-muted">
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
                          void patchFeature(feat, { sortOrder: nextOrder }, `Đã cập nhật thứ tự "${feat.title}".`)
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
                            `Đã chuyển "${feat.title}" sang ${next === "published" ? "Đang hiển thị" : "Đang ẩn"}.`,
                          )
                        }
                      />
                      <button
                        type="button"
                        aria-label={`Sửa tính năng ${feat.title}`}
                        onClick={() => setEditing(feat)}
                        className="flex h-8 w-8 items-center justify-center border border-line text-brand-navy hover:border-brand-primary hover:text-brand-primary"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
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
          </div>
        )}
      </AdminModal>

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa mục tính năng?"
        description={`Bạn chắc chắn muốn xóa mục tính năng "${deleteTarget?.title ?? ""}"?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
}
