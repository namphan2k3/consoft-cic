import "server-only";
import crypto from "node:crypto";
import { z } from "zod";
import { loadMockJson } from "@/lib/mock-loader";
import { partnerSchema, type Partner } from "./schema";
import type { PartnerRepository } from "./repository";

const listSchema = z.array(partnerSchema);
let sessionItems: Partner[] | null = null;

function getStore(): Partner[] {
  if (!sessionItems) {
    sessionItems = loadMockJson("partners.json", (raw) => listSchema.parse(raw)).map(
      (p) => ({ ...p }),
    );
  }
  return sessionItems;
}

export const mockPartnerRepo: PartnerRepository = {
  async findAll() {
    return [...getStore()];
  },
  async findById(id) {
    return getStore().find((p) => p.id === id) ?? null;
  },
  async create(input) {
    const item = partnerSchema.parse({
      id: `prt-${crypto.randomUUID()}`,
      legacyId: null,
      ...input,
    });
    getStore().push(item);
    return item;
  },
  async update(id, patch) {
    const store = getStore();
    const idx = store.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    const next = partnerSchema.parse({ ...store[idx], ...patch });
    store[idx] = next;
    return next;
  },
  async delete(id) {
    const store = getStore();
    const idx = store.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    store.splice(idx, 1);
    return true;
  },
};
