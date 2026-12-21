import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export default function HomePage() {
  return (
    <main id="main-content" className="min-h-screen bg-surface-soft">
      <section className="border-b border-line bg-white">
        <div className="wrap flex items-center justify-between py-6">
          <Link href="/" className="inline-flex items-center gap-4">
            <Image
              src={siteConfig.logos.primary}
              alt={`${siteConfig.companyName} - Since 1990`}
              width={168}
              height={92}
              priority
              className="h-12 w-auto"
            />
          </Link>
          <span className="border border-brand-primary-border bg-brand-primary-light px-3 py-1 text-caption-tag text-brand-primary">
            Phase 1 Foundation
          </span>
        </div>
      </section>

      <section className="bg-brand-navy text-white">
        <div className="wrap py-20">
          <p className="mb-4 text-caption-tag uppercase tracking-[0.12em] text-brand-primary-border">
            {siteConfig.shortName} · Since 1990
          </p>
          <h1 className="max-w-3xl text-display-banner text-white">
            {siteConfig.companyName}
          </h1>
          <p className="mt-5 max-w-2xl text-body-lead text-white/80">
            {siteConfig.slogan} Nền tảng Next.js 14 + TypeScript strict + kiến
            trúc 3 lớp chuẩn hóa đang sẵn sàng cho Phase 2 (trích xuất dữ liệu
            thật song ngữ VN/EN từ di sản MySQL và dựng Storefront).
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/lien-he" className="btn-cic">
              Liên hệ tư vấn
            </Link>
            <a
              href={siteConfig.contact.hotlineHref}
              className="btn-cic-outline-white"
            >
              Hotline: {siteConfig.contact.hotline}
            </a>
          </div>
        </div>
      </section>

      <section className="wrap py-16">
        <div className="grid gap-6 md:grid-cols-3">
          <article className="border border-t-[3px] border-line border-t-brand-primary bg-white p-7">
            <h2 className="text-heading-card text-brand-navy">
              Kiến trúc 3 lớp
            </h2>
            <p className="mt-3 text-body-std text-ink-body">
              Tách biệt nghiêm ngặt UI → service → repository → mock | db với
              Zod schema song ngữ VN/EN làm nguồn sự thật duy nhất.
            </p>
          </article>
          <article className="border border-t-[3px] border-line border-t-brand-primary bg-white p-7">
            <h2 className="text-heading-card text-brand-navy">
              Cơ sở dữ liệu cô lập
            </h2>
            <p className="mt-3 text-body-std text-ink-body">
              Chuẩn hóa 32 bảng MySQL cũ về 15 bảng PostgreSQL trong schema cô
              lập <code>consoft_web</code> và kho lưu trữ{" "}
              <code>consoft-media</code>.
            </p>
          </article>
          <article className="border border-t-[3px] border-line border-t-brand-primary bg-white p-7">
            <h2 className="text-heading-card text-brand-navy">
              Kỷ luật Governance
            </h2>
            <p className="mt-3 text-body-std text-ink-body">
              Chặn tự động qua <code>npm run ci:gate</code>: quét secret, giới
              hạn 450 dòng/file, cấm hardcode và bắt buộc xác thực API CMS.
            </p>
          </article>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-brand-footer text-white/80">
        <div className="wrap flex flex-col gap-2 py-8 text-body-sub md:flex-row md:items-center md:justify-between">
          <p>{siteConfig.contact.address}</p>
          <p>
            {siteConfig.contact.email} · {siteConfig.contact.telephone}
          </p>
        </div>
      </footer>
    </main>
  );
}
