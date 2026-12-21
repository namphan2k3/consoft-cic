import type { RedirectRule } from "./schema";

export interface RedirectRepository {
  findAll(): Promise<RedirectRule[]>;
  findBySourcePath(sourcePath: string): Promise<RedirectRule | null>;
}
