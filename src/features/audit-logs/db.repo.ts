import "server-only";
import crypto from "node:crypto";
import { getDbAdapter } from "@/lib/db-client";
import { auditLogSchema, type AuditLog } from "./schema";
import type { AuditLogRepository } from "./repository";

function toIso(val: unknown): string {
  if (val instanceof Date) return val.toISOString();
  return String(val ?? "");
}

export function toAuditLog(row: Record<string, unknown>): AuditLog {
  return auditLogSchema.parse({
    id: String(row.id ?? ""),
    actorId: row.actor_id ? String(row.actor_id) : null,
    actorEmail: String(row.actor_email ?? ""),
    action: String(row.action ?? ""),
    entity: String(row.entity ?? ""),
    entityId: String(row.entity_id ?? ""),
    detailsJson:
      row.details_json && typeof row.details_json === "object" && !Array.isArray(row.details_json)
        ? row.details_json
        : {},
    ipAddress: String(row.ip_address ?? ""),
    createdAt: toIso(row.created_at),
  });
}

export const dbAuditLogRepo: AuditLogRepository = {
  async findRecent(limit = 100) {
    const rows = await getDbAdapter().selectAll("audit_logs", {
      orderBy: [{ column: "created_at", ascending: false }],
      limit,
    });
    return rows.map(toAuditLog);
  },
  async create(input) {
    const inserted = await getDbAdapter().insertOne("audit_logs", {
      id: `aud-${crypto.randomUUID()}`,
      actor_id: input.actorId,
      actor_email: input.actorEmail,
      action: input.action,
      entity: input.entity,
      entity_id: input.entityId,
      details_json: JSON.stringify(input.detailsJson),
      ip_address: input.ipAddress,
    });
    return toAuditLog(inserted);
  },
};
