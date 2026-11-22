"use server";

import { leadSchema, getLeadAdapter, normalizePhone } from "@/lib/lead";
import type { EnquiryInput } from "@/lib/enquiry-types";

export type LeadState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string>;
  enquiryId?: string;
  customerWhatsAppStatus?: "sent" | "failed" | "skipped";
};

export async function submitLead(
  _prev: LeadState,
  formData: FormData
): Promise<LeadState> {
  const raw = {
    fullName: String(formData.get("fullName") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    phoneCountry: String(formData.get("phoneCountry") ?? ""),
    whatsapp: String(formData.get("whatsapp") ?? ""),
    email: String(formData.get("email") ?? ""),
    requirement: String(formData.get("requirement") ?? ""),
    message: String(formData.get("message") ?? ""),
    contactMethod: (formData.get("contactMethod") as EnquiryInput["contactMethod"]) ?? "phone",
    preferredDate: String(formData.get("preferredDate") ?? ""),
    preferredTime: String(formData.get("preferredTime") ?? ""),
    whatsappOptIn: formData.get("whatsappOptIn") === "on" || formData.get("whatsappOptIn") === "true",
    source: String(formData.get("source") ?? "website"),
    utmSource: String(formData.get("utmSource") ?? ""),
    utmMedium: String(formData.get("utmMedium") ?? ""),
    utmCampaign: String(formData.get("utmCampaign") ?? ""),
    utmTerm: String(formData.get("utmTerm") ?? ""),
    utmContent: String(formData.get("utmContent") ?? ""),
    // Honeypot field - real users never fill this
    company: String(formData.get("company") ?? ""),
    // T-ORG (2026-09-12): the project the form is embedded in (project
    // detail pages pass it).
    projectSlug: String(formData.get("projectSlug") ?? ""),
  };

  const parsed = leadSchema.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as string;
      if (!errors[key]) errors[key] = issue.message;
    }
    return { status: "error", message: "Please fix the highlighted fields.", errors };
  }

  // --- Honeypot: silent fake success, save nothing ---
  if (parsed.data.company && parsed.data.company.trim() !== "") {
    console.warn(`[honeypot] Bot detected - fake success returned. Name: ${parsed.data.fullName}`);
    return {
      status: "success",
      message: "Thank you! We'll be in touch shortly.",
      enquiryId: "ENQ-FAKE",
      customerWhatsAppStatus: "skipped",
    };
  }

  // --- Normalize phone numbers ---
  let normalizedPhone: string;
  let normalizedWhatsapp: string | undefined;
  try {
    normalizedPhone = normalizePhone(parsed.data.phone);
    if (parsed.data.whatsapp && parsed.data.whatsapp.trim() !== "") {
      normalizedWhatsapp = normalizePhone(parsed.data.whatsapp);
    }
  } catch {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      errors: { phone: "Please enter a valid phone number" },
    };
  }

  const enquiryInput: EnquiryInput = {
    fullName: parsed.data.fullName,
    phone: normalizedPhone,
    // ISO code of the country the visitor picked; the CRM canonicalises the
    // national number with it. Empty (form not rendered with the selector)
    // stays undefined so the CRM's legacy Indian rule applies.
    phoneCountry: parsed.data.phoneCountry || undefined,
    whatsapp: normalizedWhatsapp,
    email: parsed.data.email || undefined,
    requirement: parsed.data.requirement,
    message: parsed.data.message || undefined,
    contactMethod: parsed.data.contactMethod,
    preferredDate: parsed.data.preferredDate || undefined,
    preferredTime: parsed.data.preferredTime || undefined,
    source: parsed.data.source || "website",
    utmSource: parsed.data.utmSource || undefined,
    utmMedium: parsed.data.utmMedium || undefined,
    utmCampaign: parsed.data.utmCampaign || undefined,
    utmTerm: parsed.data.utmTerm || undefined,
    utmContent: parsed.data.utmContent || undefined,
    whatsappOptIn: parsed.data.whatsappOptIn,
    // T-ORG (2026-09-12): org + project targeting for the CRM leads mirror.
    // 2026-11-19: neither is hardcoded here any more. projectSlug came through
    // a hidden field on the project page, so read it from the raw FormData
    // (zod strips unknown keys); anything the visitor did not pick is resolved
    // by buildCrmLeadPayload from CRM_DEFAULT_ORG_SLUG / CRM_DEFAULT_PROJECT_SLUG.
    projectSlug: raw.projectSlug || undefined,
  };

  const adapter = getLeadAdapter();
  const result = await adapter.submit(enquiryInput);

  if (!result.ok) {
    return {
      status: "error",
      message: "We couldn't save your enquiry. Please try again - your information is still here.",
    };
  }

  const showWhatsAppNote =
    result.customerWhatsAppStatus === "sent";

  const message = showWhatsAppNote
    ? `Thank you, ${parsed.data.fullName.trim().split(/\s+/)[0]}! Your enquiry has been submitted successfully. We've also sent a confirmation to your WhatsApp.`
    : `Thank you, ${parsed.data.fullName.trim().split(/\s+/)[0]}! Your enquiry has been submitted successfully. Our sales representative will contact you shortly.`;

  return {
    status: "success",
    message,
    enquiryId: result.enquiryId,
    customerWhatsAppStatus: result.customerWhatsAppStatus,
  };
}