import "server-only";
import { z } from "zod";
import { getDbAdapter } from "@/lib/db-client";
import { getLeadRepo, resolveDataSource } from "@/lib/repo-factory";
import {
  createLeadInputSchema,
  leadStatusSchema,
  updateLeadInputSchema,
  type CreateLeadInput,
  type Lead,
} from "./schema";

export const bulkLeadsActionSchema = z
  .object({
    ids: z.array(z.string().trim().min(1)).min(1, "Vui lòng chọn ít nhất 1 yêu cầu.").max(100),
    action: z.enum(["set_status", "delete"]),
    status: leadStatusSchema.optional(),
  })
  .refine((d) => d.action !== "set_status" || Boolean(d.status), {
    message: "Vui lòng chọn trạng thái cần cập nhật.",
    path: ["status"],
  });

export async function countNewLeads(): Promise<number> {
  if (resolveDataSource("LEADS") === "db") {
    return getDbAdapter().count("leads", { status: "new" });
  }
  const all = await getLeadRepo().findAll();
  return all.filter((l) => l.status === "new").length;
}

export async function bulkActionLeadsAdmin(
  rawInput: unknown,
): Promise<{ ok: true; affected: number } | { ok: false; error: string; status: 400 }> {
  const parsed = bulkLeadsActionSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Dữ liệu thao tác hàng loạt không hợp lệ.",
      status: 400,
    };
  }
  const repo = getLeadRepo();
  const uniqueIds = Array.from(new Set(parsed.data.ids));
  let affected = 0;
  for (const id of uniqueIds) {
    if (parsed.data.action === "delete") {
      if (await repo.delete(id)) affected++;
    } else if (parsed.data.status) {
      if (await repo.update(id, { status: parsed.data.status })) affected++;
    }
  }
  return { ok: true, affected };
}

export async function listLeads(): Promise<Lead[]> {
  return getLeadRepo().findAll();
}

export async function getLeadById(id: string): Promise<Lead | null> {
  return getLeadRepo().findById(id);
}

export async function submitLead(
  rawInput: unknown,
): Promise<{ ok: true; lead: Lead } | { ok: false; error: string }> {
  const parsed = createLeadInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    const firstMsg = parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ.";
    return { ok: false, error: firstMsg };
  }

  // Honeypot anti-spam: reject silently if hidden `website` field is filled
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return { ok: false, error: "Yêu cầu bị từ chối." };
  }

  const cleanInput: CreateLeadInput = {
    ...parsed.data,
    website: "",
  };
  const lead = await getLeadRepo().create(cleanInput);
  return { ok: true, lead };
}

export async function updateLeadAdmin(
  id: string,
  rawPatch: unknown,
): Promise<{ ok: true; lead: Lead } | { ok: false; error: string; status: 400 | 404 }> {
  const parsed = updateLeadInputSchema.safeParse(rawPatch);
  if (!parsed.success) {
    const firstMsg = parsed.error.issues[0]?.message ?? "Dữ liệu cập nhật không hợp lệ.";
    return { ok: false, error: firstMsg, status: 400 };
  }
  const updated = await getLeadRepo().update(id, parsed.data);
  if (!updated) {
    return { ok: false, error: "Không tìm thấy yêu cầu tư vấn.", status: 404 };
  }
  return { ok: true, lead: updated };
}

export async function deleteLeadAdmin(id: string): Promise<boolean> {
  return getLeadRepo().delete(id);
}
