import type { WhatsAppDeliveryStatus } from "@/lib/enquiry-types";

/**
 * Meta WhatsApp Cloud API helper.
 *
 * Sends approved message templates to recipients via the WhatsApp Cloud
 * API. Uses the global fetch (Node 20+) - no SDK required.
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

/**
 * A phone number as the WhatsApp send expects it: `+` then country code then
 * the number, e.g. "+919025012311".
 *
 * Every outbound `to` and every phone number printed inside a WhatsApp message
 * goes through here, so a number that reaches Meta without its `+` is a bug we
 * fix once rather than at each call site.
 */
export function toWhatsAppRecipient(raw: string): string {
  const digits = toE164(raw);
  return digits ? `+${digits}` : "";
}

export interface TemplateParameter {
  type: "text";
  text: string;
}

export interface TemplateHeaderComponent {
  type: "header";
  parameters: Array<{ type: "document"; document: { link: string; filename: string } }>;
}

/** Outcome of one send: delivery status plus Meta's message ID (wamid). */
export interface WhatsAppDelivery {
  status: WhatsAppDeliveryStatus;
  /** Meta message ID (wamid.*) - used by the webhook to correlate status callbacks. */
  wamid?: string;
}

/**
 * Send a template message via the WhatsApp Cloud API.
 *
 * @param to      recipient phone number; any formatting is fine, it is
 *                normalised to "+<country><number>" before sending
 * @param templateName   approved Meta template name
 * @param parameters     ordered {{1}}, {{2}}, ... body parameter values
 * @param header         optional header component (e.g. document for brochure PDF)
 * @returns the delivery status
 */
export async function sendTemplateMessage(
  to: string,
  templateName: string,
  parameters: TemplateParameter[],
  header?: TemplateHeaderComponent
): Promise<WhatsAppDelivery> {
  const accessToken = getAccessToken();
  const phoneNumberId = getPhoneNumberId();

  const url = `https://graph.facebook.com/${GRAPH_API_VERSION}/${phoneNumberId}/messages`;

  const components: Array<Record<string, unknown>> = [];
  if (header) {
    components.push(header as unknown as Record<string, unknown>);
  }
  components.push({
    type: "body",
    parameters,
  });

  const body = {
    messaging_product: "whatsapp",
    to: toWhatsAppRecipient(to),
    type: "template",
    template: {
      name: templateName,
      language: { code: process.env.WHATSAPP_TEMPLATE_LANGUAGE ?? "en" },
      components,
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

  // Meta can return HTTP 200 with message_status "failed" inside the body
  // (e.g. 131026 undeliverable, 131030 recipient not on the test allowlist).
  // Treat those as failures instead of reporting a false "sent".
  const data = (await res.json()) as {
    messages?: Array<{ id?: string; message_status?: string; errors?: Array<{ code?: number; title?: string }> }>;
  };
  const message = data.messages?.[0];

  if (message?.message_status === "failed") {
    const code = message.errors?.[0]?.code;
    const title = message.errors?.[0]?.title;
    throw new Error(`WhatsApp delivery failed${code ? ` (code ${code})` : ""}${title ? `: ${title}` : ""}`);
  }

  if (message?.id) {
    console.log(`[whatsapp] accepted wamid=${message.id}`);
  }

  return { status: "sent", wamid: message?.id };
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
 * configured recipient. Uses the internal template with 4 params:
 *   {{1}} Name, {{2}} Phone, {{3}} Requirement, {{4}} Enquiry ID
 *
 * Template body (UTILITY, en):
 *   🔔 New website enquiry on shadhilbuilders.in. Customer {{1}} submitted
 *   the enquiry form with phone number {{2}}. They are interested in:
 *   {{3}}. Please follow up promptly. Enquiry reference: {{4}}. Full
 *   details are in the Google Sheet.
 */
export async function sendWhatsAppEnquiry(
  recipient: string,
  enquiry: EnquiryForWhatsApp
): Promise<WhatsAppDelivery> {
  const templateName = process.env.WHATSAPP_INTERNAL_TEMPLATE_NAME;
  if (!templateName) {
    throw new Error("WHATSAPP_INTERNAL_TEMPLATE_NAME not configured");
  }
  return sendTemplateMessage(recipient, templateName, [
    { type: "text", text: enquiry.fullName },
    // The team reads this in WhatsApp, so the number carries its "+" too.
    { type: "text", text: toWhatsAppRecipient(enquiry.phone) },
    { type: "text", text: enquiry.requirement },
    { type: "text", text: enquiry.enquiryId },
  ]);
}

/**
 * Send the customer-facing thank-you confirmation.
 * Uses the customer template with 2 body params + a DOCUMENT header:
 *   Header: brochure PDF (from WHATSAPP_BROCHURE_URL)
 *   {{1}} Customer first name, {{2}} Enquiry ID
 *
 * Template body (MARKETING, en):
 *   🙏 Thank you for your enquiry with Shadhil Builders & Constructions.
 *   Dear {{1}}, we have received your request and our team will contact
 *   you within 24 hours. Your enquiry reference is {{2}}. 📎 Please find
 *   attached the Shadhil Metro Heights brochure for your reference. 🏡 We
 *   look forward to helping you find your dream home.
 */
export async function sendCustomerConfirmation(
  customerWhatsApp: string,
  enquiry: EnquiryForWhatsApp
): Promise<WhatsAppDelivery> {
  const templateName = process.env.WHATSAPP_CUSTOMER_TEMPLATE_NAME;
  if (!templateName) {
    throw new Error("WHATSAPP_CUSTOMER_TEMPLATE_NAME not configured");
  }
  const firstName = enquiry.fullName.trim().split(/\s+/)[0] ?? enquiry.fullName;

  const brochureUrl = process.env.WHATSAPP_BROCHURE_URL;
  const header: TemplateHeaderComponent | undefined = brochureUrl
    ? {
        type: "header",
        parameters: [
          {
            type: "document",
            document: {
              link: brochureUrl,
              filename: "Shadhil_Metro_Heights_Brochure.pdf",
            },
          },
        ],
      }
    : undefined;

  return sendTemplateMessage(
    customerWhatsApp,
    templateName,
    [
      { type: "text", text: firstName },
      { type: "text", text: enquiry.enquiryId },
    ],
    header
  );
}