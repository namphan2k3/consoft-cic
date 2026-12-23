import "server-only";
import crypto from "node:crypto";
import { z } from "zod";
import { loadMockJson } from "@/lib/mock-loader";
import { leadSchema, type CreateLeadInput, type Lead } from "./schema";
import type { LeadRepository } from "./repository";

const listSchema = z.array(leadSchema);
const sessionLeads: Lead[] = [];

function getPersisted(): Lead[] {
  return loadMockJson("leads.json", (raw) => listSchema.parse(raw));
}

export const mockLeadRepo: LeadRepository = {
  async findAll() {
    return [...sessionLeads, ...getPersisted()];
  },
  async findById(id: string) {
    return [...sessionLeads, ...getPersisted()].find((l) => l.id === id) ?? null;
  },
  async create(input: CreateLeadInput) {
    const lead: Lead = leadSchema.parse({
      id: `mock-${crypto.randomUUID()}`,
      legacyId: null,
      leadType: input.leadType,
      fullName: input.fullName,
      company: input.company,
      email: input.email,
      phone: input.phone,
      address: input.address,
      subject: input.subject,
      message: input.message,
      sourcePage: input.sourcePage,
      status: "new",
      createdAt: new Date().toISOString(),
    });
    sessionLeads.unshift(lead);
    return lead;
  },
  async update(id, patch) {
    const sIdx = sessionLeads.findIndex((l) => l.id === id);
    if (sIdx >= 0) {
      sessionLeads[sIdx] = leadSchema.parse({ ...sessionLeads[sIdx], ...patch });
      return sessionLeads[sIdx];
    }
    const existing = getPersisted().find((l) => l.id === id);
    if (!existing) return null;
    const updated = leadSchema.parse({ ...existing, ...patch });
    sessionLeads.unshift(updated);
    return updated;
  },
  async delete(id) {
    const sIdx = sessionLeads.findIndex((l) => l.id === id);
    if (sIdx === -1) return false;
    sessionLeads.splice(sIdx, 1);
    return true;
  },
};
