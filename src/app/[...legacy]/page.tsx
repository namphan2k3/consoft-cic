import { notFound, permanentRedirect } from "next/navigation";
import { findRedirectDestination } from "@/features/redirects/service";

/**
 * Catch-all legacy `.html` redirect handler covering all 677+ historical
 * URLs from `consoft.vn` through the 3-layer `redirects` service (mock or DB).
 */
export default async function LegacyHtmlRedirectPage({
  params,
}: {
  params: { legacy: string[] };
}) {
  const path = `/${(params.legacy ?? []).join("/")}`.toLowerCase();
  if (!path.endsWith(".html")) {
    notFound();
  }
  const target = await findRedirectDestination(path);
  if (target) {
    permanentRedirect(target);
  }
  notFound();
}
