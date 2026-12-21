"use client";

import Link from "next/link";
import { Home, RefreshCw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main
      id="main-content"
      className="flex min-h-[70vh] items-center bg-surface-soft py-20"
    >
      <div className="wrap max-w-2xl border border-t-[3px] border-line border-t-brand-primary bg-white p-10">
        <p className="text-caption-tag uppercase tracking-[0.12em] text-brand-primary">
          Lỗi hệ thống
        </p>
        <h1 className="mt-3 text-heading-section text-brand-navy">
          Đã xảy ra sự cố tạm thời
        </h1>
        <p className="mt-4 text-body-std text-ink-body">
          Không thể tải nội dung ngay lúc này. Vui lòng thử lại hoặc quay về
          trang chủ.
        </p>
        <div className="mt-7 flex flex-wrap gap-4">
          <button
            type="button"
            onClick={() => reset()}
            className="btn-cic inline-flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Thử lại</span>
          </button>
          <Link href="/" className="btn-cic-secondary inline-flex items-center gap-2">
            <Home className="h-4 w-4" />
            <span>Về trang chủ</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
