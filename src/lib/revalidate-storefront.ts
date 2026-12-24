import "server-only";
import { revalidatePath } from "next/cache";

/**
 * Safely clears cached storefront routes after a CMS Create/Update/Delete mutation.
 */
export function revalidateStorefrontPaths(paths: string[] = []): void {
  try {
    revalidatePath("/", "layout");
    revalidatePath("/sitemap.xml");
    for (const p of paths) {
      if (p && p.startsWith("/")) {
        revalidatePath(p);
      }
    }
  } catch (err) {
    console.warn("[revalidate] skipped:", err instanceof Error ? err.message : err);
  }
}
