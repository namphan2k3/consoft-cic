import type { Partner } from "./schema";

export interface PartnerRepository {
  findAll(): Promise<Partner[]>;
}
