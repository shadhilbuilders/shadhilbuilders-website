import type { EnquiryInput, LeadResult } from "@/lib/enquiry-types";

/**
 * Best-effort CRM mirror for enquiries (leads).
 *
 * The Google Sheet remains the primary record and the sales team's reading
 * surface. This module POSTs the enquiry to the Shadhil CRM's public leads
 * endpoint (POST /api/public/leads) so it also becomes a real CRM Lead,
 * auto-assigned via the manager-assignment engine.
 *
 * Reliability contract (non-throwing, fail-open on missing config):
 *   - Never throws. Always returns { ok, error? } so the caller can
 *     decide whether to log-only (default) or fail the enquiry.
 *   - Runs AFTER the Google Sheets append succeeds. A CRM failure is
 *     logged only and does NOT invalidate the enquiry - the sheet is the
 *     durable record.
 *   - Gated on both CRM_PUBLIC_URL and CRM_PUBLIC_API_KEY being set. If
 *     either is absent, this is a no-op (returns { ok: false } without
 *     calling the network).
 */
export type CrmMirrorResult = { ok: true } | { ok: false; error: string };

/** Map the enquiry to the CRM's public-leads DTO shape. */
export function buildCrmLeadPayload(input: EnquiryInput): Record<string, unknown> {
  return {
    fullName: input.fullName,
    phone: input.phone,
    email: input.email ?? "",
    requirement: input.requirement,
    message: input.message ?? "",
    contactMethod: input.contactMethod,
    preferredDate: input.preferredDate ?? "",
    preferredTime: input.preferredTime ?? "",
    // source is NOT sent - the CRM forces it to "LANDING".
    // T-ORG (2026-09-12): target a specific org + project when known. The
    // CRM resolves slug -> id server-side; omitted / blank falls back to
    // PUBLIC_ORG_ID / LEADS_FALLBACK_PROJECT_ID. ownerId (optional) is
    // validated against the org by the backend before being honored.
    orgSlug: input.orgSlug ?? "",
    projectSlug: input.projectSlug ?? "",
    ownerId: input.ownerId ?? "",
  };
}

/**
 * POST the enquiry to the CRM. Never throws. Returns { ok: false } without
 * a network call when CRM env vars are unset (dev/no-config) - a
 * fail-open/no-op, matching the previous best-effort mirror behavior.
 */
export async function mirrorEnquiryToCrm(
  input: EnquiryInput
): Promise<CrmMirrorResult> {
  const url = process.env.CRM_PUBLIC_URL;
  const apiKey = process.env.CRM_PUBLIC_API_KEY;
  if (!url || !apiKey) {
    return { ok: false, error: "CRM leads not configured (CRM_PUBLIC_URL, CRM_PUBLIC_API_KEY)" };
  }
  try {
    const response = await fetch(
      `${url.replace(/\/$/, "")}/api/public/leads`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
        },
        body: JSON.stringify(buildCrmLeadPayload(input)),
      }
    );
    if (!response.ok) {
      return {
        ok: false,
        error: `CRM leads rejected with HTTP ${response.status}: ${(
          await response.text().catch(() => "")
        ).slice(0, 300)}`,
      };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unknown CRM mirror error",
    };
  }
}
