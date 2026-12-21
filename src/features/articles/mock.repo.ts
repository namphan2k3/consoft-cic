import "server-only";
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

function getArticles(): Article[] {
  return loadMockJson("articles.json", (raw) => articlesListSchema.parse(raw));
}

function getCategories(): ArticleCategory[] {
  return loadMockJson("article-categories.json", (raw) =>
    categoriesListSchema.parse(raw),
  );
}

export const mockArticleRepo: ArticleRepository = {
  async findAll() {
    return getArticles();
  },
  async findBySlug(slug: string) {
    return getArticles().find((a) => a.slug === slug) ?? null;
  },
  async findAllCategories() {
    return getCategories();
  },
};
