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

export const createPartnerInputSchema = z.object({
  name: z.string().trim().min(2, "Vui lòng nhập tên khách hàng / đối tác.").max(200),
  logoUrl: z.string().trim().min(1, "Vui lòng chọn hoặc nhập đường dẫn logo.").max(500),
  websiteUrl: z.string().trim().max(500).default(""),
  sortOrder: z.number().int().min(0).max(9999).default(100),
  status: contentStatusSchema.default("published"),
});

export const updatePartnerInputSchema = createPartnerInputSchema.partial();

export type Partner = z.infer<typeof partnerSchema>;
export type CreatePartnerInput = z.infer<typeof createPartnerInputSchema>;
export type UpdatePartnerInput = z.infer<typeof updatePartnerInputSchema>;
