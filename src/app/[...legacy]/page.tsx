import { notFound, permanentRedirect, redirect } from "next/navigation";
import { findRedirectRule } from "@/features/redirects/service";

export const dynamic = "force-dynamic";

/**
 * Catch-all redirect handler covering all legacy `.html` URLs and custom
 * SEO redirects managed from `/admin/seo`.
 */
export default async function LegacyHtmlRedirectPage({
  params,
}: {
  params: { legacy: string[] };
}) {
  const path = `/${(params.legacy ?? []).join("/")}`.toLowerCase();
  const rule = await findRedirectRule(path);
  if (!rule) {
    notFound();
  }
  if (rule.statusCode === 302 || rule.statusCode === 307) {
    redirect(rule.destinationPath);
  }
  permanentRedirect(rule.destinationPath);
}
