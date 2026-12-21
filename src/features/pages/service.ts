import "server-only";
import { getPageRepo } from "@/lib/repo-factory";
import type { StaticPage } from "./schema";

export async function getStaticPageBySlug(slug: string): Promise<StaticPage | null> {
  const page = await getPageRepo().findBySlug(slug);
  if (!page || page.status !== "published") return null;
  return page;
}
