import { z } from "zod";
import { contentStatusSchema } from "@/lib/types";

export const supportSchema = z.object({
  id: z.string(),
  legacyId: z.number().int().nullable().default(null),
  fullName: z.string(),
  region: z.enum(["north", "south"]),
  phone: z.string().default(""),
  phoneHref: z.string().default(""),
  email: z.string().default(""),
  zalo: z.string().default(""),
  sortOrder: z.number().int().default(999),
  status: contentStatusSchema.default("published"),
});

export type SupportContact = z.infer<typeof supportSchema>;
