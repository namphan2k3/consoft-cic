import "server-only";
import { z } from "zod";
import { loadMockJson } from "@/lib/mock-loader";
import { supportSchema, type SupportContact } from "./schema";
import type { SupportRepository } from "./repository";

const listSchema = z.array(supportSchema);

export const mockSupportRepo: SupportRepository = {
  async findAll() {
    return loadMockJson("supports.json", (raw) => listSchema.parse(raw));
  },
};
