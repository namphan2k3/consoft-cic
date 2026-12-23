import "server-only";
import crypto from "node:crypto";
import { z } from "zod";
import { loadMockJson } from "@/lib/mock-loader";
import { categorySchema, type Category } from "./schema";
import type { CategoryRepository } from "./repository";

const listSchema = z.array(categorySchema);
let sessionItems: Category[] | null = null;

function getStore(): Category[] {
  if (!sessionItems) {
    sessionItems = loadMockJson("categories.json", (raw) => listSchema.parse(raw)).map(
      (c) => ({ ...c }),
    );
  }
  return sessionItems;
}

export const mockCategoryRepo: CategoryRepository = {
  async findAll() {
    return [...getStore()];
  },
  async findById(id: string) {
    return getStore().find((c) => c.id === id) ?? null;
  },
  async findBySlug(slug: string) {
    return getStore().find((c) => c.slug === slug) ?? null;
  },
  async create(input) {
    const item = categorySchema.parse({
      id: `cat-${crypto.randomUUID()}`,
      legacyId: null,
      parentId: input.parentId ?? null,
      slug: input.slug,
      name: input.name,
      summary: input.summary,
      descriptionHtml: input.descriptionHtml,
      bannerUrl: input.bannerUrl,
      showProductsInMenu: input.showProductsInMenu,
      showHome: input.showHome,
      sortOrder: input.sortOrder,
      status: input.status,
      seo: input.seo,
      enStatus: input.enStatus,
      enData: input.enData,
    });
    getStore().push(item);
    return item;
  },
  async update(id, patch) {
    const store = getStore();
    const idx = store.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    const prev = store[idx];
    const next = categorySchema.parse({
      ...prev,
      ...patch,
      parentId: patch.parentId === undefined ? prev.parentId : patch.parentId,
      seo: patch.seo ?? prev.seo,
      enData: patch.enData ?? prev.enData,
    });
    store[idx] = next;
    return next;
  },
  async delete(id) {
    const store = getStore();
    const idx = store.findIndex((c) => c.id === id);
    if (idx === -1) return false;
    store.splice(idx, 1);
    return true;
  },
};
