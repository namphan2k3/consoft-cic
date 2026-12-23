import "server-only";
import crypto from "node:crypto";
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

let sessionList: RedirectRule[] | null = null;

function getStore(): RedirectRule[] {
  if (!sessionList) {
    const rows = loadMockJson("redirects.json", (raw) =>
      legacyRedirectListSchema.parse(raw),
    );
    sessionList = rows.map((r, i) =>
      redirectRuleSchema.parse({
        id: `redir-${i + 1}`,
        sourcePath: r.source.toLowerCase(),
        destinationPath: r.destination,
        statusCode: 308,
        isActive: true,
      }),
    );
  }
  return sessionList;
}

export const mockRedirectRepo: RedirectRepository = {
  async findAll() {
    return [...getStore()];
  },
  async findById(id) {
    return getStore().find((r) => r.id === id) ?? null;
  },
  async findBySourcePath(sourcePath) {
    const normalized = sourcePath.toLowerCase();
    return getStore().find((r) => r.sourcePath === normalized && r.isActive) ?? null;
  },
  async create(input) {
    const item = redirectRuleSchema.parse({
      id: `redir-${crypto.randomUUID()}`,
      ...input,
      sourcePath: input.sourcePath.toLowerCase(),
    });
    getStore().unshift(item);
    return item;
  },
  async update(id, patch) {
    const store = getStore();
    const idx = store.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    const next = redirectRuleSchema.parse({
      ...store[idx],
      ...patch,
      sourcePath: (patch.sourcePath ?? store[idx].sourcePath).toLowerCase(),
    });
    store[idx] = next;
    return next;
  },
  async delete(id) {
    const store = getStore();
    const idx = store.findIndex((r) => r.id === id);
    if (idx === -1) return false;
    store.splice(idx, 1);
    return true;
  },
};
