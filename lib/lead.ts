import type { EnquiryInput, LeadResult, WhatsAppDeliveryStatus } from "@/lib/enquiry-types";

export type { EnquiryInput, LeadResult, WhatsAppDeliveryStatus } from "@/lib/enquiry-types";

// Re-export the client-safe schema + phone normalization so the server action
// and tests keep a single source of truth. The schema lives in
// lib/enquiry-schema.ts (no server-only imports) so the client form can use it
// without pulling googleapis into the browser bundle.
export { leadSchema, normalizePhone, type LeadInput } from "@/lib/enquiry-schema";

// ---------------------------------------------------------------------------
// LeadAdapter interface (swappable backend)
// ---------------------------------------------------------------------------

export interface LeadAdapter {
  submit(lead: EnquiryInput): Promise<LeadResult>;
}

// ---------------------------------------------------------------------------
// Default dev adapter: append to a local JSONL file (no external deps)
// ---------------------------------------------------------------------------

import { promises as fs } from "fs";
import path from "path";
import { generateEnquiryId } from "@/lib/enquiry-id";

export const localFileAdapter: LeadAdapter = {
  async submit(input: EnquiryInput): Promise<LeadResult> {
    try {
      const enquiryId = generateEnquiryId();
      const dir = path.join(process.cwd(), ".data");
      await fs.mkdir(dir, { recursive: true });
      const line = JSON.stringify({
        ...input,
        enquiryId,
        receivedAt: new Date().toISOString(),
      });
      await fs.appendFile(path.join(dir, "leads.jsonl"), line + "\n", "utf8");
      return { ok: true, enquiryId, customerWhatsAppStatus: "skipped" };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Failed to save lead" };
    }
  },
};

// ---------------------------------------------------------------------------
// Adapter selection - use Google Sheets + WhatsApp when env vars present,
// fall back to local file adapter in dev.
// ---------------------------------------------------------------------------

import { googleSheetsWhatsAppAdapter } from "@/lib/enquiry-adapter";

export function getLeadAdapter(): LeadAdapter {
  const hasGoogleConfig =
    !!process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
    !!process.env.GOOGLE_PRIVATE_KEY &&
    !!process.env.GOOGLE_SHEET_ID;

  if (hasGoogleConfig) {
    return googleSheetsWhatsAppAdapter;
  }
  return localFileAdapter;
}