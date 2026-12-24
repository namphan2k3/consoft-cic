import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getServerAdminSession } from "@/lib/admin-auth";
import { AdminLoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Đăng nhập CMS",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getServerAdminSession();
  if (session) {
    redirect("/admin");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-brand-navy px-4 py-10">
      <div className="w-full max-w-md border border-t-[4px] border-line border-t-brand-primary bg-white p-7 shadow-card sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <Image
            src={siteConfig.logos.primary}
            alt="CIC Since 1990"
            width={132}
            height={72}
            priority
            unoptimized
            className="mb-3 h-12 w-auto"
          />
          <h1 className="text-[20px] font-bold uppercase tracking-tight text-brand-navy">
            Quản Trị Nội Dung Consoft
          </h1>
          <p className="mt-1 inline-flex items-center gap-1.5 text-[12.5px] text-ink-muted">
            <ShieldCheck className="h-4 w-4 text-brand-primary" />
            <span>Đăng nhập dành cho nhân viên quản trị</span>
          </p>
        </div>

        <AdminLoginForm />

        <div className="mt-6 border-t border-line pt-4 text-center text-[12px] text-ink-muted">
          <Link href="/" className="font-semibold text-brand-primary hover:underline">
            ← Quay lại trang chủ {siteConfig.shortName}
          </Link>
        </div>
      </div>
    </div>
  );
}
