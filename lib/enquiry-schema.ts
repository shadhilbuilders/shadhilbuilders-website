import { z } from "zod";
import { ISO_COUNTRY_CODES } from "@/lib/countries";

// ---------------------------------------------------------------------------
// Phone normalization (Indian + international → E.164)
// ---------------------------------------------------------------------------

/**
 * Normalize a raw phone number to E.164 format (digits only, no +).
 *
 * Handles:
 *   +91XXXXXXXXXX  → 91XXXXXXXXXX
 *   91XXXXXXXXXX   → 91XXXXXXXXXX
 *   0XXXXXXXXXX    → 91XXXXXXXXXX  (strip leading 0, prepend 91)
 *   XXXXXXXXXX     → 91XXXXXXXXXX  (10 digits starting 6-9 = Indian mobile)
 *   +1XXXXXXXXXX   → 1XXXXXXXXXX   (international, strip +)
 *
 * Returns the normalized string, or throws if the number is unparseable.
 */
export function normalizePhone(raw: string): string {
  let digits = raw.replace(/[\s\-().]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);

  // Indian: starts with 91 and has 12 digits total
  if (/^91\d{10}$/.test(digits)) return digits;
  // Indian: starts with 0 and has 11 digits → strip 0, prepend 91
  if (/^0\d{10}$/.test(digits)) return "91" + digits.slice(1);
  // Indian mobile: 10 digits starting with 6-9 → prepend 91
  if (/^[6-9]\d{9}$/.test(digits)) return "91" + digits;
  // International: 6+ digits, starts with a valid country code. The floor is 6,
  // not 7, because a national number validated against a country can be that
  // short - the CRM canonicalises using phoneCountry.
  if (/^\d{6,15}$/.test(digits)) return digits;

  throw new Error("Invalid phone number format");
}

// ---------------------------------------------------------------------------
// Zod schema (server-side validation)
// ---------------------------------------------------------------------------

export const leadSchema = z.object({
  fullName: z.string().min(2, "Name is required").max(100, "Name is too long"),
  // Length is checked on submit against the digit count (see superRefine): spaces,
  // dashes, brackets and a leading + are formatting, not content. 24 characters is
  // room for a 15-digit number plus separators.
  phone: z.string().max(24, "Phone number is too long"),
  // ISO 3166-1 alpha-2 of the number's country, uppercased. Optional: absent
  // keeps the legacy Indian rule, both here and in the CRM. Validated against
  // the real ISO list in lib/countries.ts, not a /^[A-Z]{2}$/ shape.
  phoneCountry: z
    .string()
    .trim()
    .toUpperCase()
    .refine(
      (value) => value === "" || ISO_COUNTRY_CODES.has(value),
      "Please select a valid country"
    )
    .optional(),
  // Same bound as `phone`: when the visitor ticks "same number as my WhatsApp"
  // the phone value is submitted here, and an international number can be up
  // to 15 digits (normalizePhone enforces 6-15).
  whatsapp: z.string().max(24, "WhatsApp number is too long").optional().or(z.literal("")),
  email: z.email("Please enter a valid email").max(200, "Email is too long").optional().or(z.literal("")),
  requirement: z.string().min(1, "Please select a requirement").max(50, "Requirement is too long"),
  message: z.string().max(2000, "Message is too long").optional().or(z.literal("")),
  contactMethod: z.enum(["phone", "whatsapp", "email"]).default("phone"),
  preferredDate: z.string().max(20).optional().or(z.literal("")),
  preferredTime: z.string().max(20).optional().or(z.literal("")),
  // New fields
  whatsappOptIn: z.boolean().optional().default(false),
  source: z.string().max(50).optional().or(z.literal("")),
  utmSource: z.string().max(200).optional().or(z.literal("")),
  utmMedium: z.string().max(200).optional().or(z.literal("")),
  utmCampaign: z.string().max(200).optional().or(z.literal("")),
  utmTerm: z.string().max(200).optional().or(z.literal("")),
  utmContent: z.string().max(200).optional().or(z.literal("")),
  // Honeypot - must be empty for real users
  company: z.string().max(0, "Invalid submission").optional().or(z.literal("")),
}).superRefine((data, ctx) => {
  // Country-aware phone bound. A national number from a known country can be
  // shorter than an Indian mobile: UAE is 9 digits, Singapore 8. Without a
  // country the old 10-digit Indian floor stays. 15 digits is the E.164 ceiling.
  const digits = data.phone.replace(/\D/g, "");
  const min = data.phoneCountry ? 6 : 10;
  if (digits.length < min || digits.length > 15) {
    ctx.addIssue({
      code: "custom",
      path: ["phone"],
      message: data.phoneCountry
        ? "Please enter a valid phone number (6-15 digits)"
        : "Please enter a valid 10-digit mobile number",
    });
  }
});

export type LeadInput = z.infer<typeof leadSchema>;
