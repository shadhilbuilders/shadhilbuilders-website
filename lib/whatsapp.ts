import type { WhatsAppDeliveryStatus } from "@/lib/enquiry-types";

/**
 * Meta WhatsApp Cloud API helper.
 *
 * Sends approved message templates to recipients via the WhatsApp Cloud
 * API. Uses the global fetch (Node 20+) — no SDK required.
 *
 * Server-side only. All credentials come from env vars; nothing is
 * hardcoded and nothing is exposed to the client.
 */

const GRAPH_API_VERSION = "v26.0";

function getAccessToken(): string {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  if (!token) throw new Error("WHATSAPP_ACCESS_TOKEN not configured");
  return token;
}

function getPhoneNumberId(): string {
  const id = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!id) throw new Error("WHATSAPP_PHONE_NUMBER_ID not configured");
  return id;
}

/** Normalize a raw phone number to E.164 (digits only, no +). */
export function toE164(raw: string): string {
  // Strip spaces, dashes, parentheses, dots
  let digits = raw.replace(/[\s\-().]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  return digits;
}

export interface TemplateParameter {
  type: "text";
  text: string;
}

/**
 * Send a template message via the WhatsApp Cloud API.
 *
 * @param to      recipient phone number in E.164 (e.g. "919025012311")
 * @param templateName   approved Meta template name
 * @param parameters     ordered {{1}}, {{2}}, ... parameter values
 * @returns the delivery status
 */
export async function sendTemplateMessage(
  to: string,
  templateName: string,
  parameters: TemplateParameter[]
): Promise<WhatsAppDeliveryStatus> {
  const accessToken = getAccessToken();
  const phoneNumberId = getPhoneNumberId();

  const url = `https://graph.facebook.com/${GRAPH_API_VERSION}/${phoneNumberId}/messages`;

  const body = {
    messaging_product: "whatsapp",
    to,
    type: "template",
    template: {
      name: templateName,
      language: { code: process.env.WHATSAPP_TEMPLATE_LANGUAGE ?? "en" },
      components: [
        {
          type: "body",
          parameters,
        },
      ],
    },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`WhatsApp API error ${res.status}: ${text}`);
  }

  return "sent";
}

export type EnquiryForWhatsApp = {
  enquiryId: string;
  fullName: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  requirement: string;
  message?: string;
  contactMethod: string;
  preferredDate?: string;
  preferredTime?: string;
};

/**
 * Send the internal "New Shadhil Builders Enquiry" notification to a
 * configured recipient. Uses the internal template with 10 params:
 *   {{1}} ID, {{2}} Name, {{3}} Phone, {{4}} WhatsApp, {{5}} Email,
 *   {{6}} Requirement, {{7}} Contact Method, {{8}} Preferred Date,
 *   {{9}} Preferred Time, {{10}} Message
 */
export async function sendWhatsAppEnquiry(
  recipient: string,
  enquiry: EnquiryForWhatsApp
): Promise<WhatsAppDeliveryStatus> {
  const templateName = process.env.WHATSAPP_INTERNAL_TEMPLATE_NAME;
  if (!templateName) {
    throw new Error("WHATSAPP_INTERNAL_TEMPLATE_NAME not configured");
  }
  return sendTemplateMessage(toE164(recipient), templateName, [
    { type: "text", text: enquiry.enquiryId },
    { type: "text", text: enquiry.fullName },
    { type: "text", text: enquiry.phone },
    { type: "text", text: enquiry.whatsapp ?? "—" },
    { type: "text", text: enquiry.email ?? "—" },
    { type: "text", text: enquiry.requirement },
    { type: "text", text: enquiry.contactMethod },
    { type: "text", text: enquiry.preferredDate ?? "—" },
    { type: "text", text: enquiry.preferredTime ?? "—" },
    { type: "text", text: enquiry.message ?? "—" },
  ]);
}

/**
 * Send the customer-facing thank-you confirmation.
 * Uses the customer template with 2 params:
 *   {{1}} Customer first name, {{2}} Enquiry ID
 */
export async function sendCustomerConfirmation(
  customerWhatsApp: string,
  enquiry: EnquiryForWhatsApp
): Promise<WhatsAppDeliveryStatus> {
  const templateName = process.env.WHATSAPP_CUSTOMER_TEMPLATE_NAME;
  if (!templateName) {
    throw new Error("WHATSAPP_CUSTOMER_TEMPLATE_NAME not configured");
  }
  const firstName = enquiry.fullName.trim().split(/\s+/)[0] ?? enquiry.fullName;
  return sendTemplateMessage(toE164(customerWhatsApp), templateName, [
    { type: "text", text: firstName },
    { type: "text", text: enquiry.enquiryId },
  ]);
}