import { getServerAdminSession } from "@/lib/admin-auth";
import { getSafeSmtpSummary } from "@/lib/lead-mailer";
import { isRecaptchaConfigured } from "@/lib/lead-notifications";
import { getSiteSettings } from "@/features/settings/service";
import { SettingsEditorForm } from "@/components/admin/settings-editor-form";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = getServerAdminSession();
  if (!session || session.role !== "super_admin") {
    return (
      <div className="border border-line bg-white p-8 text-center">
        <h1 className="text-[18px] font-bold text-brand-navy">Không có quyền truy cập</h1>
        <p className="mt-2 text-[13.5px] text-ink-muted">
          Chỉ tài khoản <strong>Quản trị viên</strong> mới được phép thay đổi cài đặt chung của hệ thống.
        </p>
      </div>
    );
  }
  const settings = await getSiteSettings();
  const smtp = getSafeSmtpSummary();
  return (
    <SettingsEditorForm
      initialSettings={settings}
      integrationStatus={{
        smtpConfigured: smtp.configured,
        smtpHost: smtp.host,
        smtpFrom: smtp.from,
        recaptchaConfigured: isRecaptchaConfigured(),
      }}
    />
  );
}
