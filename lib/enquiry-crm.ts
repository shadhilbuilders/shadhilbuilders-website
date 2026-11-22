import type { EnquiryInput, LeadResult } from "@/lib/enquiry-types";
import { site } from "@/lib/site";

/**
 * First value that is a non-empty string after trimming.
 *
 * 2026-11-19: used for the CRM org/project defaults. The landing page's lead
 * payload sends the CRM a slug the backend resolves to an id, and both the org
 * and the project are now env-configurable (CRM_DEFAULT_ORG_SLUG,
 * CRM_DEFAULT_PROJECT_SLUG) so pointing the site at a different CRM org is a
 * config change rather than a code change. A whitespace-only env value counts
 * as unset - a stray space in a Vercel variable should not become a slug.
 */
function firstNonEmpty(...values: Array<string | undefined | null>): string {
  for (const value of values) {
    if (typeof value === "string" && value.trim().length > 0) return value.trim();
  }
  return "";
}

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
    // The CRM needs the country to read a bare national number (UAE 9 digits,
    // Singapore 8). Omitted entirely when absent so the payload for a legacy
    // Indian enquiry stays byte-identical and the CRM applies its Indian rule.
    ...(input.phoneCountry ? { phoneCountry: input.phoneCountry } : {}),
    email: input.email ?? "",
    requirement: input.requirement,
    message: input.message ?? "",
    contactMethod: input.contactMethod,
    preferredDate: input.preferredDate ?? "",
    preferredTime: input.preferredTime ?? "",
    // source is NOT sent - the CRM forces it to "LANDING".
    // T-ORG (2026-09-12): target a specific org + project when known. The
    // CRM resolves slug -> id server-side.
    //
    // 2026-11-19: the org is now configurable instead of a literal. Order is
    // form value -> CRM_DEFAULT_ORG_SLUG -> the company's single org. The
    // project has no such constant to fall back on, so an unset default sends
    // "" and the CRM uses its own fallback project.
    orgSlug: firstNonEmpty(input.orgSlug, process.env.CRM_DEFAULT_ORG_SLUG, site.orgSlug),
    projectSlug: firstNonEmpty(input.projectSlug, process.env.CRM_DEFAULT_PROJECT_SLUG),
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
