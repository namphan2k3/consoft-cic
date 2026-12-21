import "server-only";
import { getRedirectRepo } from "@/lib/repo-factory";
import type { RedirectRule } from "./schema";

export async function listRedirects(): Promise<RedirectRule[]> {
  return getRedirectRepo().findAll();
}

export async function findRedirectDestination(
  sourcePath: string,
): Promise<string | null> {
  const normalized = sourcePath.trim().toLowerCase();
  if (!normalized.startsWith("/")) return null;
  const rule = await getRedirectRepo().findBySourcePath(normalized);
  if (!rule || !rule.isActive) return null;
  return rule.destinationPath;
}
