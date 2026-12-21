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
};
