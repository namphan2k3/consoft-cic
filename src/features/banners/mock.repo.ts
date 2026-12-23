import "server-only";
import crypto from "node:crypto";
import { z } from "zod";
import { loadMockJson } from "@/lib/mock-loader";
import { bannerSchema, type Banner } from "./schema";
import type { BannerRepository } from "./repository";

const listSchema = z.array(bannerSchema);
let sessionItems: Banner[] | null = null;

function getStore(): Banner[] {
  if (!sessionItems) {
    sessionItems = loadMockJson("banners.json", (raw) => listSchema.parse(raw)).map(
      (b) => ({ ...b }),
    );
  }
  return sessionItems;
}

export const mockBannerRepo: BannerRepository = {
  async findAll() {
    return [...getStore()];
  },
  async findById(id) {
    return getStore().find((b) => b.id === id) ?? null;
  },
  async create(input) {
    const item = bannerSchema.parse({
      id: `ban-${crypto.randomUUID()}`,
      legacyId: null,
      ...input,
    });
    getStore().push(item);
    return item;
  },
  async update(id, patch) {
    const store = getStore();
    const idx = store.findIndex((b) => b.id === id);
    if (idx === -1) return null;
    const prev = store[idx];
    const next = bannerSchema.parse({
      ...prev,
      ...patch,
      enData: patch.enData ?? prev.enData,
    });
    store[idx] = next;
    return next;
  },
  async delete(id) {
    const store = getStore();
    const idx = store.findIndex((b) => b.id === id);
    if (idx === -1) return false;
    store.splice(idx, 1);
    return true;
  },
};
