"use client";

import { useState } from "react";
import { Globe, Lock, Unlock } from "lucide-react";
import { toVietnameseSlug } from "@/lib/slug";

export { toVietnameseSlug };

interface AdminSeoBoxProps {
  slug: string;
  title: string;
  description: string;
  keywords: string;
  pathPrefix: string;
  onChange: (next: {
    slug?: string;
    title?: string;
    description?: string;
    keywords?: string;
  }) => void;
}

export function AdminSeoBox({
  slug,
  title,
  description,
  keywords,
  pathPrefix,
  onChange,
}: AdminSeoBoxProps) {
  const [slugUnlocked, setSlugUnlocked] = useState(false);

  const previewUrl = `consoft.vn${pathPrefix}${slug || "duong-dan-seo"}`;

  return (
    <div className="border border-line bg-surface-soft p-4">
      <div className="mb-4 flex items-center gap-2 border-b border-line pb-2.5">
        <Globe className="h-4 w-4 text-brand-primary" />
        <h3 className="text-[14px] font-bold text-brand-navy">
          Tối ưu tìm kiếm Google (SEO)
        </h3>
      </div>

      {/* Live SERP Preview */}
      <div className="mb-4 border border-line bg-white p-3.5">
        <p className="truncate text-[12px] text-emerald-700">{previewUrl}</p>
        <p className="mt-0.5 truncate text-[16px] font-medium text-blue-700">
          {title || "Tiêu đề SEO sẽ hiển thị ở đây | CIC Consoft"}
        </p>
        <p className="mt-1 line-clamp-2 text-[12.5px] leading-snug text-ink-body">
          {description || "Mô tả ngắn meta description (khuyến nghị 140–160 ký tự) hiển thị trên Google."}
        </p>
      </div>

      <div className="space-y-3">
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-[12.5px] font-semibold text-brand-navy">
              Đường dẫn trang
            </label>
            <button
              type="button"
              onClick={() => setSlugUnlocked((v) => !v)}
              className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-brand-primary hover:underline"
            >
              {slugUnlocked ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
              <span>{slugUnlocked ? "Khóa lại" : "Mở khóa sửa tay"}</span>
            </button>
          </div>
          <input
            type="text"
            value={slug}
            readOnly={!slugUnlocked}
            onChange={(e) => onChange({ slug: toVietnameseSlug(e.target.value) })}
            className={`h-9 w-full border border-line-input px-3 text-[13px] focus:border-brand-primary focus:outline-none ${
              slugUnlocked ? "bg-white text-ink-primary" : "bg-surface-editorial text-ink-muted"
            }`}
          />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between text-[12.5px]">
            <label className="font-semibold text-brand-navy">Tiêu đề Google</label>
            <span className={title.length > 65 ? "text-red-600" : "text-ink-muted"}>
              {title.length}/65
            </span>
          </div>
          <input
            type="text"
            value={title}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder="Tiêu đề hiển thị trên Google..."
            className="h-9 w-full border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
          />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between text-[12.5px]">
            <label className="font-semibold text-brand-navy">Mô tả ngắn trên Google</label>
            <span className={description.length > 165 ? "text-red-600" : "text-ink-muted"}>
              {description.length}/160
            </span>
          </div>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => onChange({ description: e.target.value })}
            placeholder="Mô tả tóm tắt nội dung trang..."
            className="w-full border border-line-input bg-white p-2.5 text-[13px] focus:border-brand-primary focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-[12.5px] font-semibold text-brand-navy">
            Từ khóa tìm kiếm
          </label>
          <input
            type="text"
            value={keywords}
            onChange={(e) => onChange({ keywords: e.target.value })}
            placeholder="từ khóa 1, từ khóa 2, ..."
            className="h-9 w-full border border-line-input bg-white px-3 text-[13px] focus:border-brand-primary focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
