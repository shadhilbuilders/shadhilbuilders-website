import { google } from "googleapis";
import type { EnquiryRow } from "@/lib/enquiry-types";

/**
 * Google Sheets helper.
 *
 * Authenticates with a service account (JSON key) and appends enquiry
 * rows to a configured spreadsheet. Server-side only - never expose
 * credentials to the client.
 */

let sheetsClient: ReturnType<typeof google.sheets> | null = null;

function getSheetsClient() {
  if (sheetsClient) return sheetsClient;

  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKeyRaw = process.env.GOOGLE_PRIVATE_KEY;

  if (!clientEmail || !privateKeyRaw) {
    throw new Error("Google Sheets env vars not configured (GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY)");
  }

  // Handle multiline private keys - env vars may have literal \n that need unescaping.
  const privateKey = privateKeyRaw.replace(/\\n/g, "\n");

  const auth = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  sheetsClient = google.sheets({ version: "v4", auth });
  return sheetsClient;
}

export async function appendEnquiryRow(row: EnquiryRow): Promise<void> {
  const sheetId = process.env.GOOGLE_SHEET_ID;
  const sheetName = process.env.GOOGLE_SHEET_NAME ?? "Shadhil Enquiries";

  if (!sheetId) {
    throw new Error("GOOGLE_SHEET_ID not configured");
  }

  const sheets = getSheetsClient();

  const values = [
    [
      row.enquiryId,
      row.submittedAt,
      row.fullName,
      row.phone,
      row.whatsapp ?? "",
      row.email ?? "",
      row.requirement,
      row.message ?? "",
      row.contactMethod,
      row.preferredDate ?? "",
      row.preferredTime ?? "",
      row.source,
      row.utmSource ?? "",
      row.utmMedium ?? "",
      row.utmCampaign ?? "",
      row.utmTerm ?? "",
      row.utmContent ?? "",
      row.whatsapp1Status,
      row.whatsapp2Status,
      row.customerWhatsappStatus,
      row.status,
    ],
  ];

  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: `${sheetName}!A1`,
    valueInputOption: "RAW",
    requestBody: { values },
  });
}

/** Column headers for the Google Sheet - use when initializing a new sheet. */
export const SHEET_HEADERS = [
  "Enquiry ID",
  "Submitted At",
  "Full Name",
  "Phone",
  "WhatsApp",
  "Email",
  "Requirement",
  "Message",
  "Preferred Contact Method",
  "Preferred Date",
  "Preferred Time",
  "Source",
  "UTM Source",
  "UTM Medium",
  "UTM Campaign",
  "UTM Term",
  "UTM Content",
  "WhatsApp #1 Status",
  "WhatsApp #2 Status",
  "Customer WhatsApp Status",
  "Status",
];