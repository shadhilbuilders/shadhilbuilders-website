import { z } from "zod";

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
  // International: 7+ digits, starts with a valid country code
  if (/^\d{7,15}$/.test(digits)) return digits;

  throw new Error("Invalid phone number format");
}

// ---------------------------------------------------------------------------
// Zod schema (server-side validation)
// ---------------------------------------------------------------------------

export const leadSchema = z.object({
  fullName: z.string().min(2, "Name is required").max(100, "Name is too long"),
  phone: z.string().min(10, "Please enter a valid 10-digit mobile number").max(13, "Phone number is too long"),
  whatsapp: z.string().max(13, "WhatsApp number is too long").optional().or(z.literal("")),
  email: z.string().email("Please enter a valid email").max(200, "Email is too long").optional().or(z.literal("")),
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
  // Honeypot — must be empty for real users
  company: z.string().max(0, "Invalid submission").optional().or(z.literal("")),
});

export type LeadInput = z.infer<typeof leadSchema>;
