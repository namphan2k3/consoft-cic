import { z } from "zod";

export const leadTypeSchema = z.enum(["contact", "trial", "pricing"]);
export const leadStatusSchema = z.enum(["new", "processing", "done", "spam"]);

export const leadSchema = z.object({
  id: z.string(),
  legacyId: z.number().int().nullable().default(null),
  leadType: leadTypeSchema.default("contact"),
  fullName: z.string().min(1),
  company: z.string().default(""),
  email: z.string().email(),
  phone: z.string().default(""),
  address: z.string().default(""),
  subject: z.string().default(""),
  message: z.string().default(""),
  sourcePage: z.string().default(""),
  status: leadStatusSchema.default("new"),
  createdAt: z.string().default(""),
});

export const createLeadInputSchema = z.object({
  leadType: leadTypeSchema.default("contact"),
  fullName: z.string().trim().min(2, "Vui lòng nhập họ và tên.").max(150),
  company: z.string().trim().max(200).default(""),
  email: z.string().trim().email("Địa chỉ email chưa hợp lệ.").max(150),
  phone: z.string().trim().max(40).default(""),
  address: z.string().trim().max(250).default(""),
  subject: z.string().trim().max(200).default(""),
  message: z.string().trim().max(3000).default(""),
  sourcePage: z.string().trim().max(250).default(""),
  /** Honeypot anti-spam field — must stay empty for real users. */
  website: z.string().max(200).optional(),
});

export const updateLeadInputSchema = z.object({
  status: leadStatusSchema.optional(),
  fullName: z.string().trim().min(2, "Vui lòng nhập họ và tên.").max(150).optional(),
  company: z.string().trim().max(200).optional(),
  email: z.string().trim().email("Địa chỉ email chưa hợp lệ.").max(150).optional(),
  phone: z.string().trim().max(40).optional(),
  address: z.string().trim().max(250).optional(),
  subject: z.string().trim().max(200).optional(),
  message: z.string().trim().max(3000).optional(),
  leadType: leadTypeSchema.optional(),
});

export type Lead = z.infer<typeof leadSchema>;
export type CreateLeadInput = z.infer<typeof createLeadInputSchema>;
export type UpdateLeadInput = z.infer<typeof updateLeadInputSchema>;
