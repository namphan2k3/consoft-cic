import type { CreateLeadInput, Lead } from "./schema";

export interface LeadRepository {
  findAll(): Promise<Lead[]>;
  create(input: CreateLeadInput): Promise<Lead>;
}
