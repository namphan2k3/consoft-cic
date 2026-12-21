import Link from "next/link";
import { Home, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="flex min-h-[70vh] items-center bg-surface-soft py-20"
    >
      <div className="wrap max-w-2xl border border-t-[3px] border-line border-t-brand-primary bg-white p-10">
        <p className="text-caption-tag uppercase tracking-[0.12em] text-brand-primary">
          404 · {siteConfig.shortName}
        </p>
        <h1 className="mt-3 text-heading-section text-brand-navy">
          Không tìm thấy trang yêu cầu
        </h1>
        <p className="mt-4 text-body-std text-ink-body">
          Đường dẫn có thể đã thay đổi trong quá trình nâng cấp hệ thống. Vui
          lòng quay về trang chủ hoặc liên hệ {siteConfig.contact.email}.
        </p>
        <div className="mt-7 flex flex-wrap gap-4">
          <Link href="/" className="btn-cic inline-flex items-center gap-2">
            <Home className="h-4 w-4" />
            <span>Về trang chủ</span>
          </Link>
          <a
            href={siteConfig.contact.hotlineHref}
            className="btn-cic-secondary inline-flex items-center gap-2"
          >
            <Phone className="h-4 w-4" />
            <span>Gọi {siteConfig.contact.hotline}</span>
          </a>
        </div>
      </div>
    </main>
  );
}
