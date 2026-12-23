import "server-only";
import crypto from "node:crypto";
import { z } from "zod";
import { loadMockJson } from "@/lib/mock-loader";
import { pageSchema, type StaticPage } from "./schema";
import type { PageRepository } from "./repository";

const listSchema = z.array(pageSchema);
let sessionItems: StaticPage[] | null = null;

function getStore(): StaticPage[] {
  if (!sessionItems) {
    sessionItems = loadMockJson("pages.json", (raw) => listSchema.parse(raw)).map(
      (p) => ({ ...p }),
    );
  }
  return sessionItems;
}

export const mockPageRepo: PageRepository = {
  async findAll() {
    return [...getStore()];
  },
  async findById(id) {
    return getStore().find((p) => p.id === id) ?? null;
  },
  async findBySlug(slug) {
    return getStore().find((p) => p.slug === slug) ?? null;
  },
  async create(input) {
    const item = pageSchema.parse({
      id: `page-${crypto.randomUUID()}`,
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
    const prev = store[idx];
    const next = pageSchema.parse({
      ...prev,
      ...patch,
      extraJson: patch.extraJson ?? prev.extraJson,
      seo: patch.seo ?? prev.seo,
      enData: patch.enData ?? prev.enData,
    });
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
