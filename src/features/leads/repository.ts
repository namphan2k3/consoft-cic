import type { CreateLeadInput, Lead, UpdateLeadInput } from "./schema";

export interface LeadRepository {
  findAll(): Promise<Lead[]>;
  findById(id: string): Promise<Lead | null>;
  create(input: CreateLeadInput): Promise<Lead>;
  update(id: string, patch: UpdateLeadInput): Promise<Lead | null>;
  delete(id: string): Promise<boolean>;
}
