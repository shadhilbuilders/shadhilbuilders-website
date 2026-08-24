import { z } from "zod";

// Lead schema (server-side validation).
export const leadSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(7, "A valid phone number is required"),
  whatsapp: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  requirement: z.string().optional(),
  message: z.string().optional(),
  contactMethod: z.enum(["phone", "whatsapp", "email"]).default("phone"),
  preferredDate: z.string().optional(),
  preferredTime: z.string().optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;

// Storage/notification adapter. Swap the local implementation for Supabase,
// CRM, email, Slack, etc. without touching the server action.
export interface LeadAdapter {
  submit(lead: LeadInput): Promise<{ ok: boolean; error?: string }>;
}

// Default adapter: append to a local JSONL file (dev-safe, no external deps).
import { promises as fs } from "fs";
import path from "path";

export const localFileAdapter: LeadAdapter = {
  async submit(lead) {
    try {
      const dir = path.join(process.cwd(), ".data");
      await fs.mkdir(dir, { recursive: true });
      const line = JSON.stringify({ ...lead, receivedAt: new Date().toISOString() });
      await fs.appendFile(path.join(dir, "leads.jsonl"), line + "\n", "utf8");
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Failed to save lead" };
    }
  },
};

export function getLeadAdapter(): LeadAdapter {
  // Swap in Supabase/CRM here when env vars are present.
  return localFileAdapter;
}
