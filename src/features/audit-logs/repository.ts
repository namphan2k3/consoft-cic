import type { AuditLog, CreateAuditLogInput } from "./schema";

export interface AuditLogRepository {
  findRecent(limit?: number): Promise<AuditLog[]>;
  create(input: CreateAuditLogInput): Promise<AuditLog>;
}
