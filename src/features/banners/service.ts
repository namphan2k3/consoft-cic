import "server-only";
import { compareByPriorityAndRecency } from "@/lib/types";
import { getBannerRepo } from "@/lib/repo-factory";
import type { Banner } from "./schema";

export async function getHeroSlides(): Promise<Banner[]> {
  const all = await getBannerRepo().findAll();
  return all
    .filter((b) => b.status === "published" && b.groupKey === "hero_slide" && b.imageUrl)
    .sort(compareByPriorityAndRecency);
}

export async function getInnerBanner(): Promise<Banner | null> {
  const all = await getBannerRepo().findAll();
  return (
    all
      .filter((b) => b.status === "published" && b.groupKey === "inner_banner" && b.imageUrl)
      .sort(compareByPriorityAndRecency)[0] ?? null
  );
}
