"use client";

import Link from "next/link";
import { ExternalLink, Unlink } from "lucide-react";
import type { Category } from "@/features/categories/schema";
import { AdminImageField } from "./admin-image-field";

interface ProductSidebarPanelProps {
  status: "published" | "draft";
  categoryId: string;
  categories: Category[];
  sortOrder: number;
  isFeaturedHome: boolean;
  imageUrl: string;
  bannerUrl: string;
  onStatusChange: (next: "published" | "draft") => void;
  onCategoryChange: (next: string) => void;
  onSortOrderChange: (next: number) => void;
  onFeaturedChange: (next: boolean) => void;
  onImageUrlChange: (next: string) => void;
  onBannerUrlChange: (next: string) => void;
  onUploadError: (msg: string) => void;
}

export function ProductSidebarPanel({
  status,
  categoryId,
  categories,
  sortOrder,
  isFeaturedHome,
  imageUrl,
  bannerUrl,
  onStatusChange,
  onCategoryChange,
  onSortOrderChange,
  onFeaturedChange,
  onImageUrlChange,
  onBannerUrlChange,
  onUploadError,
}: ProductSidebarPanelProps) {
  return (
    <div className="space-y-5">
      <section className="space-y-4 border border-line bg-white p-5">
        <h2 className="border-b border-line pb-2.5 text-[14.5px] font-bold text-brand-navy">
          Xuất bản &amp; Phân loại
        </h2>

        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            Trạng thái hiển thị
          </label>
          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value as "published" | "draft")}
            className="h-9 w-full appearance-auto border border-line-input bg-white px-3 text-[13px] font-semibold text-brand-navy focus:border-brand-primary focus:outline-none"
          >
            <option value="published">Đang hiển thị</option>
            <option value="draft">Đang ẩn</option>
          </select>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between gap-2">
            <label className="block text-[12.5px] font-bold text-brand-navy">
              Danh mục sản phẩm
            </label>
            {categoryId && (
              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/categories/${categoryId}`}
                  title="Mở danh mục đang liên kết"
                  className="inline-flex items-center gap-0.5 text-[11.5px] font-semibold text-brand-primary hover:underline"
                >
                  <span>Mở</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
                <button
                  type="button"
                  onClick={() => onCategoryChange("")}
                  className="inline-flex items-center gap-0.5 text-[11.5px] font-semibold text-amber-800 hover:underline"
                >
                  <Unlink className="h-3 w-3" />
                  <span>Gỡ liên kết</span>
                </button>
              </div>
            )}
          </div>
          <select
            value={categoryId}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="h-9 w-full appearance-auto border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
          >
            <option value="">— Chưa phân nhóm —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[12.5px] font-bold text-brand-navy">
            Thứ tự hiển thị
          </label>
          <input
            type="number"
            min={0}
            max={9999}
            value={sortOrder}
            onChange={(e) => onSortOrderChange(Number(e.target.value))}
            className="h-9 w-full border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
          />
        </div>

        <label className="flex cursor-pointer items-start gap-2 border-t border-line pt-3 text-[13px] font-medium text-brand-navy">
          <input
            type="checkbox"
            checked={isFeaturedHome}
            onChange={(e) => onFeaturedChange(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-brand-primary"
          />
          <span>
            Hiển thị trong mục &ldquo;Sản phẩm nổi bật&rdquo; ở trang chủ
          </span>
        </label>
      </section>

      <section className="space-y-4 border border-line bg-white p-5">
        <h2 className="border-b border-line pb-2.5 text-[14.5px] font-bold text-brand-navy">
          Hình ảnh sản phẩm
        </h2>
        <AdminImageField
          label="Ảnh đại diện sản phẩm"
          value={imageUrl}
          onChange={onImageUrlChange}
          folder="products"
          compact
          onUploadError={onUploadError}
        />
        <div className="border-t border-line pt-4">
          <AdminImageField
            label="Ảnh banner trang chi tiết"
            value={bannerUrl}
            onChange={onBannerUrlChange}
            folder="banners"
            compact
            onUploadError={onUploadError}
          />
        </div>
      </section>
    </div>
  );
}
