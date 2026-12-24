import Link from "next/link";
import { ShieldAlert } from "lucide-react";

interface AdminAccessDeniedProps {
  requiredRole: "editor" | "super_admin";
  featureLabel?: string;
}

export function AdminAccessDenied({
  requiredRole,
  featureLabel,
}: AdminAccessDeniedProps) {
  const roleLabel =
    requiredRole === "super_admin"
      ? "Quản trị viên"
      : "Biên tập viên hoặc Quản trị viên";

  return (
    <div className="border border-line bg-white p-8 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-primary-light text-brand-primary">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <h1 className="text-[18px] font-bold text-brand-navy">
        Không có quyền truy cập
      </h1>
      <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-ink-muted">
        {featureLabel ? (
          <>
            Chức năng <strong>{featureLabel}</strong> chỉ dành cho tài khoản{" "}
            <strong>{roleLabel}</strong>.
          </>
        ) : (
          <>
            Chỉ tài khoản <strong>{roleLabel}</strong> mới được phép truy cập
            chức năng này.
          </>
        )}{" "}
        Nếu bạn cần cấp thêm quyền, vui lòng liên hệ Quản trị viên hệ thống.
      </p>
      <div className="mt-5">
        <Link
          href="/admin"
          className="btn-cic inline-flex min-h-[38px] items-center px-4 py-2 text-[13px]"
        >
          Quay về trang Tổng quan
        </Link>
      </div>
    </div>
  );
}
