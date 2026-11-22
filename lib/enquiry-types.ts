/**
 * Shared enquiry types.
 *
 * These are the domain model shared across the server action, the
 * LeadAdapter, the Google Sheets helper, and the WhatsApp helper.
 */

export type ContactMethod = "phone" | "whatsapp" | "email";

export type WhatsAppDeliveryStatus = "sent" | "failed" | "skipped";

/** Raw, validated enquiry input (post-Zod, pre-processing). */
export interface EnquiryInput {
  fullName: string;
  phone: string;
  /** ISO 3166-1 alpha-2 of the number as typed ("IN", "AE", "US"). Optional:
   *  absent means the CRM applies its legacy Indian rule. */
  phoneCountry?: string;
  whatsapp?: string;
  email?: string;
  requirement: string;
  message?: string;
  contactMethod: ContactMethod;
  preferredDate?: string;
  preferredTime?: string;
  source?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  whatsappOptIn?: boolean;
  /** T-ORG (2026-09-12): org + project targeting for the CRM leads mirror. */
  orgSlug?: string;
  projectSlug?: string;
  /** Optional direct-owner override for the CRM leads mirror (validated on
   *  the backend; blank/absent falls through to engine assignment). */
  ownerId?: string;
}

/** A fully-processed enquiry with generated ID and delivery statuses. */
export interface EnquiryRow {
  enquiryId: string;
  submittedAt: string;
  fullName: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  requirement: string;
  message?: string;
  contactMethod: ContactMethod;
  preferredDate?: string;
  preferredTime?: string;
  source: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  whatsapp1Status: WhatsAppDeliveryStatus;
  whatsapp2Status: WhatsAppDeliveryStatus;
  customerWhatsappStatus: WhatsAppDeliveryStatus;
  /** Per-message delivery cell text ("wa1 sent wamid... | cust ..."). */
  deliveryCell?: string;
  status: string;
}

/** Result returned by a LeadAdapter after processing an enquiry. */
export interface LeadResult {
  ok: boolean;
  error?: string;
  enquiryId?: string;
  customerWhatsAppStatus?: WhatsAppDeliveryStatus;
}
