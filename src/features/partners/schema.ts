import { z } from "zod";
import { contentStatusSchema } from "@/lib/types";

export const partnerSchema = z.object({
  id: z.string(),
  legacyId: z.number().int().nullable().default(null),
  name: z.string(),
  logoUrl: z.string().default(""),
  websiteUrl: z.string().default(""),
  sortOrder: z.number().int().default(999),
  status: contentStatusSchema.default("published"),
});

export type Partner = z.infer<typeof partnerSchema>;
