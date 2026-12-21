import { z } from "zod";

export const redirectRuleSchema = z.object({
  id: z.string(),
  sourcePath: z.string().min(1),
  destinationPath: z.string().min(1),
  statusCode: z.number().int().min(301).max(308).default(308),
  isActive: z.boolean().default(true),
});

export type RedirectRule = z.infer<typeof redirectRuleSchema>;
