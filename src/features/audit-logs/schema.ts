import { z } from "zod";

export const auditLogSchema = z.object({
  id: z.string(),
  actorId: z.string().nullable().default(null),
  actorEmail: z.string().default(""),
  action: z.string().min(1),
  entity: z.string().min(1),
  entityId: z.string().default(""),
  detailsJson: z.record(z.unknown()).default({}),
  ipAddress: z.string().default(""),
  createdAt: z.string().default(""),
});

export const createAuditLogInputSchema = z.object({
  actorId: z.string().nullable(),
  actorEmail: z.string().default(""),
  action: z.string().min(1),
  entity: z.string().min(1),
  entityId: z.string().default(""),
  detailsJson: z.record(z.unknown()).default({}),
  ipAddress: z.string().default(""),
});

export type AuditLog = z.infer<typeof auditLogSchema>;
export type CreateAuditLogInput = z.infer<typeof createAuditLogInputSchema>;
