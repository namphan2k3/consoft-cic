import type { Article, ArticleCategory } from "./schema";

export interface ArticleRepository {
  findAll(): Promise<Article[]>;
  findBySlug(slug: string): Promise<Article | null>;
  findAllCategories(): Promise<ArticleCategory[]>;
}
