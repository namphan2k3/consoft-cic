import type { StaticPage } from "./schema";

export type StaticPageCreateData = Omit<StaticPage, "id" | "legacyId">;
export type StaticPageUpdateData = Partial<Omit<StaticPage, "id" | "legacyId">>;

export interface PageRepository {
  findAll(): Promise<StaticPage[]>;
  findById(id: string): Promise<StaticPage | null>;
  findBySlug(slug: string): Promise<StaticPage | null>;
  create(input: StaticPageCreateData): Promise<StaticPage>;
  update(id: string, patch: StaticPageUpdateData): Promise<StaticPage | null>;
  delete(id: string): Promise<boolean>;
}
