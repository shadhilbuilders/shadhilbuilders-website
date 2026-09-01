import type { EnquiryInput } from "@/lib/enquiry-types";

/**
 * Best-effort Supabase mirror for enquiries (leads).
 *
 * The Google Sheet remains the primary record and the sales team's reading
 * surface. This module writes a structured copy to public.enquiries in
 * Supabase so we can run SQL analytics, build admin tooling, or migrate the
 * reading surface later without re-keying data from a sheet.
 *
 * Reliability contract:
 *   - Never throws. Always returns { ok, error? } so the caller can
 *     decide whether to log-only (default) or fail the enquiry.
 *   - The caller MUST pass the same enquiry_id the Sheets adapter
 *     generated, so the two records correlate 1:1.
 *   - The insert payload matches docs/enquiries-table.sql 1:1.
 *
 * When to call this:
 *   - After the Google Sheets append succeeds (in enquiry-adapter.ts).
 *   - The caller logs and continues on { ok: false } - the Sheets
 *     append is the durable record.
 */

export type EnquiryMirrorRow = {
  enquiryId: string;
  submittedAt: string; // ISO 8601
  fullName: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  requirement: string;
  message?: string;
  contactMethod: "phone" | "whatsapp" | "email";
  preferredDate?: string; // YYYY-MM-DD
  preferredTime?: string; // HH:MM
  source?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  status?: string;
  sheetRowNumber?: number;
};

export type MirrorResult = { ok: true } | { ok: false; error: string };

/**
 * Build the EnquiryMirrorRow from a Sheets adapter context. Helper
 * separated from mirrorEnquiryToSupabase so tests can verify the mapping
 * without needing a Supabase mock.
 */
export function buildEnquiryMirrorRow(args: {
  enquiryId: string;
  submittedAt: string;
  sheetRowNumber: number;
  input: EnquiryInput;
}): EnquiryMirrorRow {
  return {
    enquiryId: args.enquiryId,
    submittedAt: args.submittedAt,
    fullName: args.input.fullName,
    phone: args.input.phone,
    whatsapp: args.input.whatsapp,
    email: args.input.email,
    requirement: args.input.requirement,
    message: args.input.message,
    contactMethod: args.input.contactMethod ?? "phone",
    preferredDate: args.input.preferredDate,
    preferredTime: args.input.preferredTime,
    source: args.input.source ?? "website",
    utmSource: args.input.utmSource,
    utmMedium: args.input.utmMedium,
    utmCampaign: args.input.utmCampaign,
    utmTerm: args.input.utmTerm,
    utmContent: args.input.utmContent,
    // status is a snapshot at sync time; the sheet remains the
    // editable surface so this is a hint, not a source of truth
    status: "New",
    sheetRowNumber: args.sheetRowNumber,
  };
}

/**
 * Insert an enquiry mirror row into public.enquiries. Never throws.
 *
 * Caller contract: call AFTER the Google Sheets append succeeds. On
 * { ok: false } the caller should console.error and continue - the
 * enquiry is already saved durably on the sheet.
 */
export async function mirrorEnquiryToSupabase(
  row: EnquiryMirrorRow
): Promise<MirrorResult> {
  try {
    // Dynamic import keeps the service-role key out of any module that
    // might accidentally be bundled into the client. The factory itself
    // is also server-only by audit.
    const { getSupabaseServerClient } = await import("@/lib/supabase-server");
    const supabase = getSupabaseServerClient();

    const { error } = await supabase
      .from("enquiries")
      .insert({
        enquiry_id: row.enquiryId,
        submitted_at: row.submittedAt,
        full_name: row.fullName,
        phone: row.phone,
        whatsapp: row.whatsapp ?? null,
        email: row.email ?? null,
        requirement: row.requirement,
        message: row.message ?? null,
        contact_method: row.contactMethod,
        preferred_date: row.preferredDate ?? null,
        preferred_time: row.preferredTime ?? null,
        source: row.source ?? "website",
        utm_source: row.utmSource ?? null,
        utm_medium: row.utmMedium ?? null,
        utm_campaign: row.utmCampaign ?? null,
        utm_term: row.utmTerm ?? null,
        utm_content: row.utmContent ?? null,
        status: row.status ?? "New",
        sheet_row_number: row.sheetRowNumber ?? null,
        // synced_at is filled by the column DEFAULT (now()) - we don't
        // pass it explicitly so retries and clock skew don't fight it.
      })
      .select("enquiry_id")
      .single();

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch (err) {
    // getSupabaseServerClient can throw if SUPABASE_URL/SECRET_KEY are
    // not set. In production the env vars are guaranteed; in dev they
    // might be missing. Either way, never propagate.
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Unknown Supabase mirror error",
    };
  }
}
