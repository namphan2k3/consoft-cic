import "server-only";
import { getAuditLogRepo } from "@/lib/repo-factory";
import { extractClientIp } from "@/lib/rate-limit";
import type { AdminSessionPayload } from "@/lib/admin-session";
import type { AuditLog } from "./schema";

export async function listRecentAuditLogs(limit = 100): Promise<AuditLog[]> {
  return getAuditLogRepo().findRecent(limit);
}

/**
 * Records an admin action with `actorId` sourced strictly from the verified HMAC session.
 */
export async function recordAuditLog(params: {
  session: AdminSessionPayload;
  request?: Request;
  action: string;
  entity: string;
  entityId?: string;
  details?: Record<string, unknown>;
}): Promise<void> {
  try {
    await getAuditLogRepo().create({
      actorId: params.session.sub,
      actorEmail: params.session.email,
      action: params.action,
      entity: params.entity,
      entityId: params.entityId ?? "",
      detailsJson: params.details ?? {},
      ipAddress: params.request ? extractClientIp(params.request) : "",
    });
  } catch (err) {
    console.warn("[audit_logs] Failed to persist audit log:", err instanceof Error ? err.message : err);
  }
}
