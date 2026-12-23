import type { Article, ArticleCategory } from "./schema";

export type ArticleCreateData = Omit<Article, "id" | "legacyId">;
export type ArticleUpdateData = Partial<Omit<Article, "id" | "legacyId">>;
export type ArticleCategoryCreateData = Omit<ArticleCategory, "id" | "legacyId">;
export type ArticleCategoryUpdateData = Partial<Omit<ArticleCategory, "id" | "legacyId">>;

export interface ArticleRepository {
  findAll(): Promise<Article[]>;
  findById(id: string): Promise<Article | null>;
  findBySlug(slug: string): Promise<Article | null>;
  create(input: ArticleCreateData): Promise<Article>;
  update(id: string, patch: ArticleUpdateData): Promise<Article | null>;
  delete(id: string): Promise<boolean>;

  findAllCategories(): Promise<ArticleCategory[]>;
  findCategoryById(id: string): Promise<ArticleCategory | null>;
  findCategoryBySlug(slug: string): Promise<ArticleCategory | null>;
  createCategory(input: ArticleCategoryCreateData): Promise<ArticleCategory>;
  updateCategory(id: string, patch: ArticleCategoryUpdateData): Promise<ArticleCategory | null>;
  deleteCategory(id: string): Promise<boolean>;
}
