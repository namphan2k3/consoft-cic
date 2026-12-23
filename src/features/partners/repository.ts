import type { Partner } from "./schema";

export type PartnerCreateData = Omit<Partner, "id" | "legacyId">;
export type PartnerUpdateData = Partial<Omit<Partner, "id" | "legacyId">>;

export interface PartnerRepository {
  findAll(): Promise<Partner[]>;
  findById(id: string): Promise<Partner | null>;
  create(input: PartnerCreateData): Promise<Partner>;
  update(id: string, patch: PartnerUpdateData): Promise<Partner | null>;
  delete(id: string): Promise<boolean>;
}
