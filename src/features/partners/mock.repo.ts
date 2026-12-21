import "server-only";
import { z } from "zod";
import { loadMockJson } from "@/lib/mock-loader";
import { partnerSchema, type Partner } from "./schema";
import type { PartnerRepository } from "./repository";

const listSchema = z.array(partnerSchema);

export const mockPartnerRepo: PartnerRepository = {
  async findAll() {
    return loadMockJson("partners.json", (raw) => listSchema.parse(raw));
  },
};
