import type { RedirectRule } from "./schema";

export type RedirectCreateData = Omit<RedirectRule, "id">;
export type RedirectUpdateData = Partial<Omit<RedirectRule, "id">>;

export interface RedirectRepository {
  findAll(): Promise<RedirectRule[]>;
  findById(id: string): Promise<RedirectRule | null>;
  findBySourcePath(sourcePath: string): Promise<RedirectRule | null>;
  create(input: RedirectCreateData): Promise<RedirectRule>;
  update(id: string, patch: RedirectUpdateData): Promise<RedirectRule | null>;
  delete(id: string): Promise<boolean>;
}
