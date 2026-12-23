import type { SupportContact } from "./schema";

export type SupportCreateData = Omit<SupportContact, "id" | "legacyId">;
export type SupportUpdateData = Partial<Omit<SupportContact, "id" | "legacyId">>;

export interface SupportRepository {
  findAll(): Promise<SupportContact[]>;
  findById(id: string): Promise<SupportContact | null>;
  create(input: SupportCreateData): Promise<SupportContact>;
  update(id: string, patch: SupportUpdateData): Promise<SupportContact | null>;
  delete(id: string): Promise<boolean>;
}
