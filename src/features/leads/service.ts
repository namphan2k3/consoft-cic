import "server-only";
import { getLeadRepo } from "@/lib/repo-factory";
import {
  createLeadInputSchema,
  updateLeadInputSchema,
  type CreateLeadInput,
  type Lead,
} from "./schema";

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
