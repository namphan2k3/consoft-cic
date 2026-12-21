import type { StaticPage } from "./schema";

export interface PageRepository {
  findAll(): Promise<StaticPage[]>;
  findBySlug(slug: string): Promise<StaticPage | null>;
}
