import "server-only";
import { getLeadRepo } from "@/lib/repo-factory";
import { createLeadInputSchema, type CreateLeadInput, type Lead } from "./schema";

export async function listLeads(): Promise<Lead[]> {
  return getLeadRepo().findAll();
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
