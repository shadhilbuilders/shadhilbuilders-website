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

/**
 * Appends an enquiry row and returns the sheet row number it landed on
 * (0 if the API did not report one), so delivery statuses can be written
 * back to that exact row after notifications settle.
 */
export async function appendEnquiryRow(row: EnquiryRow): Promise<number> {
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
      row.deliveryCell ?? "",
      row.status,
    ],
  ];

  const res = await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: `${sheetName}!A1`,
    valueInputOption: "RAW",
    requestBody: { values },
  });

  // The append response reports the range that was actually written, e.g.
  // "Shadhil Enquiries!A21:U21". Strip the sheet name (which may itself
  // contain digits) and pull out the row number the row landed on, so the
  // caller can update the status cells on that exact row.
  const updatedRange = res.data.updates?.updatedRange ?? "";
  const parts = updatedRange.split("!");
  const gridPart = parts[parts.length - 1] ?? "";
  const rowNumbers = [...gridPart.matchAll(/\d+/g)].map(Number);
  return rowNumbers.length > 0 ? Math.max(...rowNumbers) : 0;
}

/** Convert a 1-based column index to A1-style letters (1 -> A, 27 -> AA). */
function columnToA1(index: number): string {
  let letters = "";
  let remaining = index;
  while (remaining > 0) {
    const rem = (remaining - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    remaining = Math.floor((remaining - 1) / 26);
  }
  return letters;
}

export type EnquiryStatusColumns = Pick<
  EnquiryRow,
  "whatsapp1Status" | "whatsapp2Status" | "customerWhatsappStatus"
>;

/**
 * Overwrite the three WhatsApp delivery-status cells (plus the Delivery
 * wamid cell when provided) for a previously appended enquiry row. Column
 * positions are derived from SHEET_HEADERS, which is the layout the manual
 * sheet setup follows (see README).
 */
export async function updateEnquiryStatuses(
  rowNumber: number,
  statuses: EnquiryStatusColumns,
  deliveryCell?: string
): Promise<void> {
  const sheetId = process.env.GOOGLE_SHEET_ID;
  const sheetName = process.env.GOOGLE_SHEET_NAME ?? "Shadhil Enquiries";

  if (!sheetId) {
    throw new Error("GOOGLE_SHEET_ID not configured");
  }

  const firstCol = columnToA1(SHEET_HEADERS.indexOf("WhatsApp #1 Status") + 1);
  const lastCol = deliveryCell !== undefined
    ? columnToA1(SHEET_HEADERS.indexOf("Delivery") + 1)
    : columnToA1(SHEET_HEADERS.indexOf("Customer WhatsApp Status") + 1);

  const sheets = getSheetsClient();
  await sheets.spreadsheets.values.update({
    spreadsheetId: sheetId,
    range: `${sheetName}!${firstCol}${rowNumber}:${lastCol}${rowNumber}`,
    valueInputOption: "RAW",
    requestBody: {
      values:
        deliveryCell !== undefined
          ? [
              [
                statuses.whatsapp1Status,
                statuses.whatsapp2Status,
                statuses.customerWhatsappStatus,
                deliveryCell,
              ],
            ]
          : [[statuses.whatsapp1Status, statuses.whatsapp2Status, statuses.customerWhatsappStatus]],
    },
  });
}

/**
 * Overwrite just the Delivery cell (wamids + webhook status trail) on one
 * enquiry row. Used by the WhatsApp webhook route.
 */
export async function updateEnquiryDelivery(
  rowNumber: number,
  deliveryCell: string
): Promise<void> {
  const sheetId = process.env.GOOGLE_SHEET_ID;
  const sheetName = process.env.GOOGLE_SHEET_NAME ?? "Shadhil Enquiries";

  if (!sheetId) {
    throw new Error("GOOGLE_SHEET_ID not configured");
  }

  const deliveryCol = columnToA1(SHEET_HEADERS.indexOf("Delivery") + 1);
  const sheets = getSheetsClient();
  await sheets.spreadsheets.values.update({
    spreadsheetId: sheetId,
    range: `${sheetName}!${deliveryCol}${rowNumber}:${deliveryCol}${rowNumber}`,
    valueInputOption: "RAW",
    requestBody: { values: [[deliveryCell]] },
  });
}

/**
 * Read the whole Delivery column (skipping the header). Returns one entry
 * per row that has content there: the sheet row number plus the raw cell
 * text. The webhook scans this list to find which row a status callback
 * belongs to.
 */
export async function readDeliveryColumn(): Promise<
  Array<{ row: number; deliveryCell: string }>
> {
  const sheetId = process.env.GOOGLE_SHEET_ID;
  const sheetName = process.env.GOOGLE_SHEET_NAME ?? "Shadhil Enquiries";

  if (!sheetId) {
    throw new Error("GOOGLE_SHEET_ID not configured");
  }

  const deliveryCol = columnToA1(SHEET_HEADERS.indexOf("Delivery") + 1);
  const sheets = getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: `${sheetName}!${deliveryCol}2:${deliveryCol}`,
    valueRenderOption: "UNFORMATTED_VALUE",
  });

  const values = res.data.values ?? [];
  const out: Array<{ row: number; deliveryCell: string }> = [];
  values.forEach((rowVals, i) => {
    const cell = typeof rowVals[0] === "string" ? rowVals[0] : "";
    if (cell.trim() !== "") {
      out.push({ row: i + 2, deliveryCell: cell });
    }
  });
  return out;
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
  "Delivery",
  "Status",
];