import { notFound, permanentRedirect } from "next/navigation";
import { z } from "zod";
import { loadMockJson } from "@/lib/mock-loader";

const redirectListSchema = z.array(
  z.object({
    source: z.string(),
    destination: z.string(),
    permanent: z.boolean().optional(),
  }),
);

let redirectMap: Map<string, string> | null = null;

function getRedirectMap(): Map<string, string> {
  if (redirectMap) return redirectMap;
  const rows = loadMockJson("redirects.json", (raw) =>
    redirectListSchema.parse(raw),
  );
  redirectMap = new Map(rows.map((r) => [r.source.toLowerCase(), r.destination]));
  return redirectMap;
}

/**
 * Catch-all legacy `.html` redirect handler covering all 677+ historical
 * URLs from `consoft.vn` (categories, products, news, intro pages) using O(1) lookup.
 */
export default function LegacyHtmlRedirectPage({
  params,
}: {
  params: { legacy: string[] };
}) {
  const path = `/${(params.legacy ?? []).join("/")}`.toLowerCase();
  if (!path.endsWith(".html")) {
    notFound();
  }
  const target = getRedirectMap().get(path);
  if (target) {
    permanentRedirect(target);
  }
  notFound();
}
