import "server-only";
import { z } from "zod";
import { loadMockJson } from "@/lib/mock-loader";
import { redirectRuleSchema, type RedirectRule } from "./schema";
import type { RedirectRepository } from "./repository";

const legacyRedirectListSchema = z.array(
  z.object({
    source: z.string(),
    destination: z.string(),
    permanent: z.boolean().optional(),
  }),
);

let cachedList: RedirectRule[] | null = null;
let cachedMap: Map<string, RedirectRule> | null = null;

function ensureCache(): { list: RedirectRule[]; map: Map<string, RedirectRule> } {
  if (cachedList && cachedMap) {
    return { list: cachedList, map: cachedMap };
  }
  const rows = loadMockJson("redirects.json", (raw) =>
    legacyRedirectListSchema.parse(raw),
  );
  const list = rows.map((r, i) =>
    redirectRuleSchema.parse({
      id: `redir-${i + 1}`,
      sourcePath: r.source.toLowerCase(),
      destinationPath: r.destination,
      statusCode: 308,
      isActive: true,
    }),
  );
  const map = new Map(list.map((item) => [item.sourcePath, item]));
  cachedList = list;
  cachedMap = map;
  return { list, map };
}

export const mockRedirectRepo: RedirectRepository = {
  async findAll() {
    return ensureCache().list;
  },
  async findBySourcePath(sourcePath: string) {
    const normalized = sourcePath.toLowerCase();
    return ensureCache().map.get(normalized) ?? null;
  },
};
