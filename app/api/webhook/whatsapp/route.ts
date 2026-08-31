import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest } from "next/server";
import {
  findSegmentByWamid,
  applyWebhookStatus,
  parseDeliveryCell,
  serializeDeliverySegment,
  type DeliverySegment,
} from "@/lib/delivery-status";
import { readDeliveryColumn, updateEnquiryDelivery } from "@/lib/google-sheets";

/**
 * Meta WhatsApp Cloud API webhook.
 *
 * GET  - Meta's one-time subscription verification handshake.
 * POST - Enquiry delivery status callbacks (delivered / read / failed).
 *        The handler matches the callback's wamid against the Delivery
 *        column of the enquiries sheet and rewrites that segment's status
 *        so the sheet shows the real end-to-end state, e.g.
 *          "wa1 sent->delivered 15:04 | cust sent->read 15:06"
 *
 * Always answers 200 to Meta regardless of internal errors (Meta retries
 * aggressively and eventually disables the subscription on failures).
 */

export const dynamic = "force-dynamic";

function verifyTokenIsConfigured(): boolean {
  return !!process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;
}

function verifySignature(rawBody: string, header: string | null): boolean {
  if (!process.env.WHATSAPP_APP_SECRET) {
    console.error("[wa-webhook] WHATSAPP_APP_SECRET not configured - all payloads rejected");
    return false;
  }
  if (!header || !header.startsWith("sha256=")) return false;

  const expected = createHmac("sha256", process.env.WHATSAPP_APP_SECRET)
    .update(rawBody)
    .digest("hex");
  const received = header.slice("sha256=".length);

  const expectedBuf = Buffer.from(expected, "utf8");
  const receivedBuf = Buffer.from(received, "utf8");
  if (expectedBuf.length !== receivedBuf.length) return false;
  return timingSafeEqual(expectedBuf, receivedBuf);
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const mode = params.get("hub.mode");
  const token = params.get("hub.verify_token");
  const challenge = params.get("hub.challenge");

  if (
    mode === "subscribe" &&
    token &&
    verifyTokenIsConfigured() &&
    token === process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN
  ) {
    return new Response(challenge ?? "", { status: 200 });
  }

  return new Response("Forbidden", { status: 403 });
}

interface WebhookStatusEntry {
  id?: string;
  status?: string;
  timestamp?: string;
  recipient_id?: string;
  errors?: Array<{ code?: number; title?: string; message?: string }>;
}

interface WebhookChangeValue {
  metadata?: { phone_number_id?: string };
  statuses?: WebhookStatusEntry[];
}

interface WebhookPayload {
  object?: string;
  entry?: Array<{
    changes?: Array<{ field?: string; value?: WebhookChangeValue }>;
  }>;
}

/** Apply one status callback to the sheet. Returns a short report line. */
async function processStatusCallback(statusEntry: WebhookStatusEntry): Promise<string> {
  const wamid = statusEntry.id;
  const webhookStatus = statusEntry.status ?? "";
  if (!wamid || !webhookStatus) return "ignored: missing id/status";

  const rows = await readDeliveryColumn();
  let match: { row: number; raw: string; index: number; segment: DeliverySegment } | null = null;

  for (const { row, deliveryCell } of rows) {
    const found = findSegmentByWamid(deliveryCell, wamid);
    if (found) {
      match = { row, raw: deliveryCell, index: found.index, segment: found.segment };
      break;
    }
  }

  if (!match) {
    return "unmatched";
  }

  const newSegmentText = applyWebhookStatus(match.segment, webhookStatus, {
    failedError: statusEntry.errors?.[0]?.code
      ? `code ${statusEntry.errors[0].code}`
      : statusEntry.errors?.[0]?.title,
    timestampSeconds: statusEntry.timestamp ? Number(statusEntry.timestamp) : undefined,
  });

  // Rebuild the cell by splicing the rewritten segment back into its
  // original position, so segment order stays stable across repeated
  // callbacks (delivered then read). Unparsable old-junk segments were
  // already dropped by parseDeliveryCell.
  const segments = parseDeliveryCell(match.raw);
  const rebuilt = segments
    .map((s, i) => (i === match.index ? newSegmentText : serializeDeliverySegment(s)))
    .join(" | ");

  await updateEnquiryDelivery(match.row, rebuilt);
  return `${match.segment.slot} -> ${rebuilt}`;
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();

  if (!verifySignature(rawBody, request.headers.get("x-hub-signature-256"))) {
    console.error("[wa-webhook] signature verification failed");
    return Response.json({ received: false }, { status: 401 });
  }

  let payload: WebhookPayload;
  try {
    payload = JSON.parse(rawBody) as WebhookPayload;
  } catch {
    return Response.json({ received: true, note: "unparsable body" });
  }

  if (payload.object !== "whatsapp_business_account") {
    return Response.json({ received: true, note: "unhandled object type" });
  }

  const reports: string[] = [];
  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      if (change.field !== "messages") continue;
      for (const statusEntry of change.value?.statuses ?? []) {
        try {
          reports.push(await processStatusCallback(statusEntry));
        } catch (err) {
          console.error("[wa-webhook] status update failed:", err);
          reports.push("error");
        }
      }
    }
  }

  if (reports.length > 0) {
    console.log("[wa-webhook]", reports.join("; "));
  }

  return Response.json({ received: true });
}