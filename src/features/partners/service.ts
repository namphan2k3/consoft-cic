import "server-only";
import { compareByPriorityAndRecency } from "@/lib/types";
import { getPartnerRepo } from "@/lib/repo-factory";
import type { Partner } from "./schema";

export async function listActivePartners(): Promise<Partner[]> {
  const all = await getPartnerRepo().findAll();
  return all
    .filter((p) => p.status === "published" && p.logoUrl)
    .sort(compareByPriorityAndRecency);
}
