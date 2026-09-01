import type { EnquiryInput, EnquiryRow, LeadResult, WhatsAppDeliveryStatus } from "@/lib/enquiry-types";
import type { LeadAdapter } from "@/lib/lead";
import { generateEnquiryId } from "@/lib/enquiry-id";
import { appendEnquiryRow, updateEnquiryStatuses } from "@/lib/google-sheets";
import {
  buildEnquiryMirrorRow,
  mirrorEnquiryToSupabase,
} from "@/lib/enquiry-supabase";
import {
  sendWhatsAppEnquiry,
  sendCustomerConfirmation,
  toE164,
  type EnquiryForWhatsApp,
  type WhatsAppDelivery,
} from "@/lib/whatsapp";
import { buildDeliveryCell, type DeliverySlot } from "@/lib/delivery-status";

/**
 * Production adapter: persists enquiries to Google Sheets and sends
 * WhatsApp notifications to both internal numbers and (when applicable)
 * the customer.
 *
 * Reliability contract:
 * - Google Sheets is the primary record. If it fails, the enquiry is
 *   considered failed and an error is returned.
 * - Supabase is a best-effort STRUCTURED MIRROR. The mirror insert runs
 *   after the Sheets append succeeds. A Supabase failure is logged only
 *   and does not invalidate the enquiry. The mirror is non-throwing by
 *   contract (see lib/enquiry-supabase.ts).
 * - WhatsApp notifications use Promise.allSettled - individual failures
 *   are logged but do not invalidate the enquiry.
 * - Final delivery statuses are written back to the sheet row after the
 *   notifications settle; a write-back failure is logged only.
 * - The customer WhatsApp notification is sent only when:
 *     1. A WhatsApp number was provided
 *     2. The customer explicitly opted in
 *   Otherwise it is skipped with a recorded reason.
 */
export const googleSheetsWhatsAppAdapter: LeadAdapter = {
  async submit(input: EnquiryInput): Promise<LeadResult> {
    const enquiryId = generateEnquiryId();
    const submittedAt = new Date().toISOString();

    // --- 1. Persist to Google Sheets (primary record) ---
    let sheetRowNumber = 0;
    try {
      sheetRowNumber = await appendEnquiryRow({
        enquiryId,
        submittedAt,
        fullName: input.fullName,
        phone: input.phone,
        whatsapp: input.whatsapp,
        email: input.email,
        requirement: input.requirement,
        message: input.message,
        contactMethod: input.contactMethod,
        preferredDate: input.preferredDate,
        preferredTime: input.preferredTime,
        source: input.source ?? "website",
        utmSource: input.utmSource,
        utmMedium: input.utmMedium,
        utmCampaign: input.utmCampaign,
        utmTerm: input.utmTerm,
        utmContent: input.utmContent,
        // Placeholder statuses - updated below after notifications
        whatsapp1Status: "skipped",
        whatsapp2Status: "skipped",
        customerWhatsappStatus: "skipped",
        status: "New",
      });
    } catch (err) {
      console.error(`[${enquiryId}] Google Sheets save failed:`, err);
      return { ok: false, error: "Failed to save enquiry" };
    }

    // --- 1b. Mirror to Supabase (best-effort, structured copy) ---
    // Sheets is still the primary record and the sales team's reading
    // surface. The mirror gives us SQL analytics and a future migration
    // path. A Supabase failure here MUST NOT fail the enquiry - log and
    // continue. The mirrorEnquiryToSupabase helper is non-throwing by
    // contract, so this block cannot crash the WhatsApp flow below.
    try {
      const mirrorRow = buildEnquiryMirrorRow({
        enquiryId,
        submittedAt,
        sheetRowNumber,
        input,
      });
      const mirrorResult = await mirrorEnquiryToSupabase(mirrorRow);
      if (!mirrorResult.ok) {
        console.error(
          `[${enquiryId}] Supabase enquiries mirror failed:`,
          mirrorResult.error
        );
      }
    } catch (err) {
      // Defensive: buildEnquiryMirrorRow is pure, so this catch is
      // unreachable in practice, but the WA delivery tracking below
      // must not be at risk from a stray throw.
      console.error(
        `[${enquiryId}] Supabase enquiries mirror crashed:`,
        err instanceof Error ? err.message : err
      );
    }

    // --- 2. Prepare WhatsApp data ---
    const enquiryForWA: EnquiryForWhatsApp = {
      enquiryId,
      fullName: input.fullName,
      phone: input.phone,
      whatsapp: input.whatsapp,
      email: input.email,
      requirement: input.requirement,
      message: input.message,
      contactMethod: input.contactMethod,
      preferredDate: input.preferredDate,
      preferredTime: input.preferredTime,
    };

    const recipient1 = process.env.WHATSAPP_RECIPIENT_1;
    const recipient2 = process.env.WHATSAPP_RECIPIENT_2;

    // Build the list of notification tasks
    type NotificationKey = "wa1" | "wa2" | "customer";
    const tasks: { key: NotificationKey; fn: () => Promise<WhatsAppDelivery> }[] = [];
    // Per-slot delivery (status + wamid) for the sheet's Delivery column;
    // the webhook matches status callbacks against these wamids.
    const deliveryCellData: Partial<Record<DeliverySlot, { status: string; wamid?: string }>> = {};

    if (recipient1) {
      tasks.push({ key: "wa1", fn: () => sendWhatsAppEnquiry(recipient1, enquiryForWA) });
    }
    if (recipient2) {
      tasks.push({ key: "wa2", fn: () => sendWhatsAppEnquiry(recipient2, enquiryForWA) });
    }

    // Customer confirmation - only if WhatsApp number provided AND opted in
    let customerWaReason: WhatsAppDeliveryStatus = "skipped";
    if (!input.whatsapp || input.whatsapp.trim() === "") {
      customerWaReason = "skipped";
      console.warn(`[${enquiryId}] Customer WhatsApp skipped: no WhatsApp number provided`);
    } else if (!input.whatsappOptIn) {
      customerWaReason = "skipped";
      console.warn(`[${enquiryId}] Customer WhatsApp skipped: no opt-in`);
    } else {
      const normalizedWa = toE164(input.whatsapp);
      tasks.push({
        key: "customer",
        fn: () => sendCustomerConfirmation(normalizedWa, enquiryForWA),
      });
    }

    // --- 3. Fire all WhatsApp notifications in parallel ---
    const results = await Promise.allSettled(tasks.map((t) => t.fn()));

    // Map results back to keys
    const statuses: Record<NotificationKey, WhatsAppDeliveryStatus> = {
      wa1: "skipped",
      wa2: "skipped",
      customer: customerWaReason,
    };

    results.forEach((result, i) => {
      const key = tasks[i].key;
      const slot: DeliverySlot = key === "customer" ? "cust" : key;
      if (result.status === "fulfilled") {
        statuses[key] = result.value.status;
        deliveryCellData[slot] = { status: result.value.status, wamid: result.value.wamid };
      } else {
        statuses[key] = "failed";
        deliveryCellData[slot] = { status: "failed" };
        console.error(`[${enquiryId}] WhatsApp ${key} failed:`, result.reason);
      }
    });

    console.log(`[${enquiryId}] Delivery: WA1=${statuses.wa1} WA2=${statuses.wa2} Customer=${statuses.customer}`);

    // --- 4. Write the final delivery statuses back to the sheet row ---
    // The row was appended with "skipped" placeholders; now that every
    // notification has settled, overwrite the status cells with the real
    // outcomes. The enquiry itself is already saved, so a write-back
    // failure is logged but must not fail the enquiry.
    if (sheetRowNumber > 0) {
      try {
        await updateEnquiryStatuses(
          sheetRowNumber,
          {
            whatsapp1Status: statuses.wa1,
            whatsapp2Status: statuses.wa2,
            customerWhatsappStatus: statuses.customer,
          },
          buildDeliveryCell(deliveryCellData)
        );
      } catch (err) {
        console.error(`[${enquiryId}] Status write-back to sheet row ${sheetRowNumber} failed:`, err);
      }
    }

    return {
      ok: true,
      enquiryId,
      customerWhatsAppStatus: statuses.customer,
    };
  },
};