import { z } from "zod";
import { contentStatusSchema } from "@/lib/types";

export const supportRegionSchema = z.enum(["north", "south"]);

export const supportSchema = z.object({
  id: z.string(),
  legacyId: z.number().int().nullable().default(null),
  fullName: z.string(),
  region: supportRegionSchema,
  phone: z.string().default(""),
  phoneHref: z.string().default(""),
  email: z.string().default(""),
  zalo: z.string().default(""),
  sortOrder: z.number().int().default(999),
  status: contentStatusSchema.default("published"),
});

export const createSupportInputSchema = z.object({
  fullName: z.string().trim().min(2, "Vui lòng nhập họ và tên.").max(180),
  region: supportRegionSchema.default("north"),
  phone: z.string().trim().min(6, "Vui lòng nhập số điện thoại.").max(40),
  phoneHref: z.string().trim().max(60).optional(),
  email: z.string().trim().max(180).default(""),
  zalo: z.string().trim().max(300).default(""),
  sortOrder: z.number().int().min(0).max(9999).default(100),
  status: contentStatusSchema.default("published"),
});

export const updateSupportInputSchema = createSupportInputSchema.partial();

export type SupportContact = z.infer<typeof supportSchema>;
export type CreateSupportInput = z.infer<typeof createSupportInputSchema>;
export type UpdateSupportInput = z.infer<typeof updateSupportInputSchema>;
