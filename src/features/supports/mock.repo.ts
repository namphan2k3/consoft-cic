import "server-only";
import crypto from "node:crypto";
import { z } from "zod";
import { loadMockJson } from "@/lib/mock-loader";
import { supportSchema, type SupportContact } from "./schema";
import type { SupportRepository } from "./repository";

const listSchema = z.array(supportSchema);
let sessionItems: SupportContact[] | null = null;

function getStore(): SupportContact[] {
  if (!sessionItems) {
    sessionItems = loadMockJson("supports.json", (raw) => listSchema.parse(raw)).map(
      (s) => ({ ...s }),
    );
  }
  return sessionItems;
}

export const mockSupportRepo: SupportRepository = {
  async findAll() {
    return [...getStore()];
  },
  async findById(id) {
    return getStore().find((s) => s.id === id) ?? null;
  },
  async create(input) {
    const item = supportSchema.parse({
      id: `sup-${crypto.randomUUID()}`,
      legacyId: null,
      ...input,
    });
    getStore().push(item);
    return item;
  },
  async update(id, patch) {
    const store = getStore();
    const idx = store.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    const next = supportSchema.parse({ ...store[idx], ...patch });
    store[idx] = next;
    return next;
  },
  async delete(id) {
    const store = getStore();
    const idx = store.findIndex((s) => s.id === id);
    if (idx === -1) return false;
    store.splice(idx, 1);
    return true;
  },
};
