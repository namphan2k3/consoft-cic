import type { SupportContact } from "./schema";

export interface SupportRepository {
  findAll(): Promise<SupportContact[]>;
}
