import "server-only";
import { z } from "zod";
import { loadMockJson } from "@/lib/mock-loader";
import { pageSchema, type StaticPage } from "./schema";
import type { PageRepository } from "./repository";

const listSchema = z.array(pageSchema);

function getAll(): StaticPage[] {
  return loadMockJson("pages.json", (raw) => listSchema.parse(raw));
}

export const mockPageRepo: PageRepository = {
  async findAll() {
    return getAll();
  },
  async findBySlug(slug: string) {
    return getAll().find((p) => p.slug === slug) ?? null;
  },
};
