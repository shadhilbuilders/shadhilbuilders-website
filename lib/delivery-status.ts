/**
 * Delivery-status cell helpers shared by the enquiry adapter (writes the
 * cell) and the WhatsApp webhook route (rewrites it when Meta reports
 * delivered / read / failed).
 *
 * The webhook has to find the sheet row for a given wamid without a
 * database, so the wamids Meta issues at send time are stored in a single
 * "Delivery" sheet column. Format:
 *
 *   wa1 sent 1234..ABC | cust sent 5678..DEF
 *
 * Each segment is `<slot> <status> <wamid>`; segments are joined with
 * " | ". Slot `wa1`, `wa2`, `cust` map to the WhatsApp #1 / #2 / Customer
 * status columns. The webhook scans only the Delivery column, matches the
 * wamid, and rewrites that segment's status portion.
 */

export type DeliverySlot = "wa1" | "wa2" | "cust";

export type DeliverySegment = {
  slot: DeliverySlot;
  status: string;
  wamid: string;
};

/** Build the Delivery cell text from per-slot status + optional wamid. */
export function buildDeliveryCell(
  deliveries: Partial<Record<DeliverySlot, { status: string; wamid?: string }>>
): string {
  const order: DeliverySlot[] = ["wa1", "wa2", "cust"];
  const segments: string[] = [];
  for (const slot of order) {
    const d = deliveries[slot];
    if (!d) continue;
    const wamidPart = d.wamid ? ` ${d.wamid}` : "";
    segments.push(`${slot} ${d.status}${wamidPart}`);
  }
  return segments.join(" | ");
}

/** Parse a Delivery cell value into segments. Tolerates partial data. */
export function parseDeliveryCell(raw: string): DeliverySegment[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  return trimmed
    .split("|")
    .map((seg) => {
      const parts = seg.trim().split(/\s+/);
      const slot = parts[0] ?? "";
      const status = parts[1] ?? "";
      const wamid = parts.slice(2).join(" ");
      return { slot, status, wamid };
    })
    .filter(
      (s): s is DeliverySegment =>
        (s.slot === "wa1" || s.slot === "wa2" || s.slot === "cust") &&
        s.status.length > 0
    );
}

/**
 * Find the segment whose wamid matches. The wamid must appear as a whole
 * whitespace-delimited token in the segment's trailing text - this survives
 * webhook rewrites (e.g. "sent->delivered 22:13 wamid.ABC") that keep the
 * wamid token. Returns { index, segment } or null.
 */
export function findSegmentByWamid(
  raw: string,
  wamid: string
): { index: number; segment: DeliverySegment } | null {
  const segments = parseDeliveryCell(raw);
  const index = segments.findIndex((s) =>
    s.wamid.split(/\s+/).includes(wamid)
  );
  if (index === -1) return null;
  return { index, segment: segments[index] };
}

/** Serialize one parsed segment back to cell text. */
export function serializeDeliverySegment(segment: DeliverySegment): string {
  return `${segment.slot} ${segment.status}${segment.wamid ? ` ${segment.wamid}` : ""}`;
}

/**
 * Rewrite a segment's status from a webhook status event. Any wamid token
 * already present is preserved so later callbacks for the same message
 * can still be matched (delivered -> read chains).
 *   delivered/read -> "wa1 sent->delivered 22:13 wamid.A"
 *   failed         -> "wa1 failed (code 131026) 22:13 wamid.A"
 */
export function applyWebhookStatus(
  segment: DeliverySegment,
  webhookStatus: string,
  opts?: { failedError?: string; timestampSeconds?: number }
): string {
  const when = opts?.timestampSeconds
    ? new Date(opts.timestampSeconds * 1000).toISOString().slice(11, 16)
    : "";
  const wamidTok = segment.wamid.split(/\s+/).find((t) => t.startsWith("wamid.")) ?? "";
  const wamidPart = wamidTok ? ` ${wamidTok}` : "";

  if (webhookStatus === "failed") {
    const errPart = opts?.failedError ? ` (${opts.failedError})` : "";
    return `${segment.slot} failed${errPart}${when ? ` ${when}` : ""}${wamidPart}`;
  }
  return `${segment.slot} sent->${webhookStatus}${when ? ` ${when}` : ""}${wamidPart}`;
}