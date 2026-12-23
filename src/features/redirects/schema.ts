import { z } from "zod";

export const redirectStatusCodeSchema = z
  .number()
  .int()
  .refine((v) => v === 301 || v === 302 || v === 307 || v === 308, {
    message: "Mã chuyển hướng phải là 301, 302, 307 hoặc 308.",
  });

export const redirectRuleSchema = z.object({
  id: z.string(),
  sourcePath: z.string().min(1),
  destinationPath: z.string().min(1),
  statusCode: z.number().int().min(301).max(308).default(308),
  isActive: z.boolean().default(true),
});

export const createRedirectInputSchema = z.object({
  sourcePath: z.string().trim().min(2, "Vui lòng nhập đường dẫn cũ (bắt đầu bằng /).").max(300),
  destinationPath: z.string().trim().min(1, "Vui lòng nhập đường dẫn đích.").max(500),
  statusCode: redirectStatusCodeSchema.default(308),
  isActive: z.boolean().default(true),
});

export const updateRedirectInputSchema = createRedirectInputSchema.partial();

export type RedirectRule = z.infer<typeof redirectRuleSchema>;
export type CreateRedirectInput = z.infer<typeof createRedirectInputSchema>;
export type UpdateRedirectInput = z.infer<typeof updateRedirectInputSchema>;
