import "server-only";
import { z } from "zod";
import { loadMockJson } from "@/lib/mock-loader";
import { categorySchema, type Category } from "./schema";
import type { CategoryRepository } from "./repository";

const listSchema = z.array(categorySchema);

function getAll(): Category[] {
  return loadMockJson("categories.json", (raw) => listSchema.parse(raw));
}

export const mockCategoryRepo: CategoryRepository = {
  async findAll() {
    return getAll();
  },
  async findBySlug(slug: string) {
    return getAll().find((c) => c.slug === slug) ?? null;
  },
};
