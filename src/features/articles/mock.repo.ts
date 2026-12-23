import "server-only";
import crypto from "node:crypto";
import { z } from "zod";
import { loadMockJson } from "@/lib/mock-loader";
import {
  articleCategorySchema,
  articleSchema,
  type Article,
  type ArticleCategory,
} from "./schema";
import type { ArticleRepository } from "./repository";

const articlesListSchema = z.array(articleSchema);
const categoriesListSchema = z.array(articleCategorySchema);

let sessionArticles: Article[] | null = null;
let sessionCategories: ArticleCategory[] | null = null;

function getArticles(): Article[] {
  if (!sessionArticles) {
    sessionArticles = loadMockJson("articles.json", (raw) =>
      articlesListSchema.parse(raw),
    ).map((a) => ({ ...a }));
  }
  return sessionArticles;
}

function getCategories(): ArticleCategory[] {
  if (!sessionCategories) {
    sessionCategories = loadMockJson("article-categories.json", (raw) =>
      categoriesListSchema.parse(raw),
    ).map((c) => ({ ...c }));
  }
  return sessionCategories;
}

export const mockArticleRepo: ArticleRepository = {
  async findAll() {
    return [...getArticles()];
  },
  async findById(id) {
    return getArticles().find((a) => a.id === id) ?? null;
  },
  async findBySlug(slug) {
    return getArticles().find((a) => a.slug === slug) ?? null;
  },
  async create(input) {
    const item = articleSchema.parse({
      id: `art-${crypto.randomUUID()}`,
      legacyId: null,
      ...input,
    });
    getArticles().push(item);
    return item;
  },
  async update(id, patch) {
    const store = getArticles();
    const idx = store.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    const prev = store[idx];
    const next = articleSchema.parse({
      ...prev,
      ...patch,
      seo: patch.seo ?? prev.seo,
      enData: patch.enData ?? prev.enData,
    });
    store[idx] = next;
    return next;
  },
  async delete(id) {
    const store = getArticles();
    const idx = store.findIndex((a) => a.id === id);
    if (idx === -1) return false;
    store.splice(idx, 1);
    return true;
  },

  async findAllCategories() {
    return [...getCategories()];
  },
  async findCategoryById(id) {
    return getCategories().find((c) => c.id === id) ?? null;
  },
  async findCategoryBySlug(slug) {
    return getCategories().find((c) => c.slug === slug) ?? null;
  },
  async createCategory(input) {
    const item = articleCategorySchema.parse({
      id: `acat-${crypto.randomUUID()}`,
      legacyId: null,
      ...input,
    });
    getCategories().push(item);
    return item;
  },
  async updateCategory(id, patch) {
    const store = getCategories();
    const idx = store.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    const prev = store[idx];
    const next = articleCategorySchema.parse({
      ...prev,
      ...patch,
      parentId: patch.parentId === undefined ? prev.parentId : patch.parentId,
      seo: patch.seo ?? prev.seo,
      enData: patch.enData ?? prev.enData,
    });
    store[idx] = next;
    return next;
  },
  async deleteCategory(id) {
    const store = getCategories();
    const idx = store.findIndex((c) => c.id === id);
    if (idx === -1) return false;
    store.splice(idx, 1);
    return true;
  },
};
