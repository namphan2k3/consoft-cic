import { z } from "zod";
import { contentStatusSchema } from "@/lib/types";

export const bannerSchema = z.object({
  id: z.string(),
  legacyId: z.number().int().nullable().default(null),
  groupKey: z.enum(["hero_slide", "inner_banner"]),
  title: z.string().default(""),
  description: z.string().default(""),
  imageUrl: z.string().default(""),
  linkUrl: z.string().default(""),
  sortOrder: z.number().int().default(999),
  status: contentStatusSchema.default("published"),
  enData: z
    .object({
      title: z.string().default(""),
      description: z.string().default(""),
    })
    .default({}),
});

export type Banner = z.infer<typeof bannerSchema>;
