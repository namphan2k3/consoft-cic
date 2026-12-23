import { z } from "zod";
import { contentStatusSchema } from "@/lib/types";

export const bannerGroupKeySchema = z.enum(["hero_slide", "inner_banner"]);

export const bannerEnDataSchema = z.object({
  title: z.string().default(""),
  description: z.string().default(""),
});

export const bannerSchema = z.object({
  id: z.string(),
  legacyId: z.number().int().nullable().default(null),
  groupKey: bannerGroupKeySchema,
  title: z.string().default(""),
  description: z.string().default(""),
  imageUrl: z.string().default(""),
  linkUrl: z.string().default(""),
  sortOrder: z.number().int().default(999),
  status: contentStatusSchema.default("published"),
  enData: bannerEnDataSchema.default({}),
});

export const createBannerInputSchema = z.object({
  groupKey: bannerGroupKeySchema.default("hero_slide"),
  title: z.string().trim().max(250).default(""),
  description: z.string().trim().max(1000).default(""),
  imageUrl: z.string().trim().min(1, "Vui lòng chọn hoặc nhập đường dẫn ảnh.").max(500),
  linkUrl: z.string().trim().max(500).default(""),
  sortOrder: z.number().int().min(0).max(9999).default(100),
  status: contentStatusSchema.default("published"),
  enData: bannerEnDataSchema.default({}),
});

export const updateBannerInputSchema = createBannerInputSchema.partial();

export type Banner = z.infer<typeof bannerSchema>;
export type CreateBannerInput = z.infer<typeof createBannerInputSchema>;
export type UpdateBannerInput = z.infer<typeof updateBannerInputSchema>;
