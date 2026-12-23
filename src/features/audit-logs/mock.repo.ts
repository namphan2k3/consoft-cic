import "server-only";
import crypto from "node:crypto";
import type { AuditLog } from "./schema";
import type { AuditLogRepository } from "./repository";

const memoryLogs: AuditLog[] = [];

export const mockAuditLogRepo: AuditLogRepository = {
  async findRecent(limit = 100) {
    return memoryLogs.slice(0, limit);
  },
  async create(input) {
    const entry: AuditLog = {
      id: `aud-${crypto.randomUUID()}`,
      ...input,
      createdAt: new Date().toISOString(),
    };
    memoryLogs.unshift(entry);
    return entry;
  },
};
