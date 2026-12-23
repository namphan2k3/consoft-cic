import type { Category, CreateCategoryInput, UpdateCategoryInput } from "./schema";

export interface CategoryRepository {
  findAll(): Promise<Category[]>;
  findById(id: string): Promise<Category | null>;
  findBySlug(slug: string): Promise<Category | null>;
  create(input: CreateCategoryInput & { slug: string; enStatus: Category["enStatus"] }): Promise<Category>;
  update(
    id: string,
    patch: UpdateCategoryInput & { enStatus?: Category["enStatus"] },
  ): Promise<Category | null>;
  delete(id: string): Promise<boolean>;
}
