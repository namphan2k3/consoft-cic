import { requireServerAdminRole } from "@/lib/admin-auth";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { getSafeSmtpSummary } from "@/lib/lead-mailer";
import { isRecaptchaConfigured } from "@/lib/lead-notifications";
import { getSiteSettings } from "@/features/settings/service";
import { SettingsEditorForm } from "@/components/admin/settings-editor-form";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const auth = await requireServerAdminRole("super_admin");
  if (!auth.ok) {
    return (
      <AdminAccessDenied
        requiredRole="super_admin"
        featureLabel="Cài đặt chung"
      />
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
