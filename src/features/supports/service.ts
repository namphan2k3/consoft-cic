import "server-only";
import { compareByPriorityAndRecency } from "@/lib/types";
import { getSupportRepo } from "@/lib/repo-factory";
import type { SupportContact } from "./schema";

export async function getSupportsByRegion(): Promise<{
  north: SupportContact[];
  south: SupportContact[];
}> {
  const all = await getSupportRepo().findAll();
  const active = all
    .filter((s) => s.status === "published")
    .sort(compareByPriorityAndRecency);
  return {
    north: active.filter((s) => s.region === "north"),
    south: active.filter((s) => s.region === "south"),
  };
}
