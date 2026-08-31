import { describe, it, expect } from "vitest";
import {
  buildDeliveryCell,
  parseDeliveryCell,
  findSegmentByWamid,
  applyWebhookStatus,
  serializeDeliverySegment,
} from "@/lib/delivery-status";

describe("buildDeliveryCell", () => {
  it("builds segments in slot order with wamids", () => {
    const cell = buildDeliveryCell({
      cust: { status: "sent", wamid: "wamid.C" },
      wa1: { status: "sent", wamid: "wamid.A" },
      wa2: { status: "failed" },
    });
    expect(cell).toBe("wa1 sent wamid.A | wa2 failed | cust sent wamid.C");
  });

  it("returns empty string for no deliveries", () => {
    expect(buildDeliveryCell({})).toBe("");
  });
});

describe("parseDeliveryCell", () => {
  it("round-trips a built cell", () => {
    const cell = "wa1 sent wamid.A | wa2 failed | cust sent wamid.C";
    expect(parseDeliveryCell(cell)).toEqual([
      { slot: "wa1", status: "sent", wamid: "wamid.A" },
      { slot: "wa2", status: "failed", wamid: "" },
      { slot: "cust", status: "sent", wamid: "wamid.C" },
    ]);
  });

  it("handles empty and junk input", () => {
    expect(parseDeliveryCell("")).toEqual([]);
    expect(parseDeliveryCell("   ")).toEqual([]);
    expect(parseDeliveryCell("garbage!!")).toEqual([]);
    expect(parseDeliveryCell("wa1 sent wamid.A | junk here")).toEqual([
      { slot: "wa1", status: "sent", wamid: "wamid.A" },
    ]);
  });

  it("parses webhook-rewritten segments", () => {
    const cell = "wa1 sent->delivered 15:04 | cust sent wamid.C";
    expect(parseDeliveryCell(cell)).toEqual([
      { slot: "wa1", status: "sent->delivered", wamid: "15:04" },
      { slot: "cust", status: "sent", wamid: "wamid.C" },
    ]);
  });
});

describe("findSegmentByWamid", () => {
  it("finds a segment by exact wamid", () => {
    const cell = "wa1 sent wamid.A | cust sent wamid.C";
    const found = findSegmentByWamid(cell, "wamid.C");
    expect(found).toEqual({ index: 1, segment: { slot: "cust", status: "sent", wamid: "wamid.C" } });
  });

  it("finds a wamid inside a webhook-rewritten segment", () => {
    const cell = "wa1 sent->delivered 22:13 wamid.A | cust sent wamid.C";
    const found = findSegmentByWamid(cell, "wamid.A");
    expect(found?.index).toBe(0);
  });

  it("returns null when not present", () => {
    expect(findSegmentByWamid("wa1 sent wamid.A", "wamid.ZZ")).toBeNull();
    expect(findSegmentByWamid("", "wamid.X")).toBeNull();
  });
});

describe("serializeDeliverySegment", () => {
  it("round-trips a parsed segment", () => {
    const [seg] = parseDeliveryCell("cust sent wamid.C");
    expect(serializeDeliverySegment(seg)).toBe("cust sent wamid.C");
  });
});

describe("applyWebhookStatus", () => {
  const segment = { slot: "wa1" as const, status: "sent", wamid: "wamid.A" };

  it("renders delivered with timestamp and keeps the wamid", () => {
    expect(applyWebhookStatus(segment, "delivered", { timestampSeconds: 1700000000 })).toBe(
      "wa1 sent->delivered 22:13 wamid.A"
    );
  });

  it("renders read", () => {
    expect(applyWebhookStatus(segment, "read", { timestampSeconds: 1700000000 })).toBe(
      "wa1 sent->read 22:13 wamid.A"
    );
  });

  it("renders failed with error code", () => {
    expect(
      applyWebhookStatus(segment, "failed", {
        failedError: "code 131026",
        timestampSeconds: 1700000000,
      })
    ).toBe("wa1 failed (code 131026) 22:13 wamid.A");
  });

  it("renders unknown statuses generically", () => {
    expect(applyWebhookStatus(segment, "deleted")).toBe("wa1 sent->deleted wamid.A");
  });

  it("re-statuses a segment that was already rewritten (delivered -> read chain)", () => {
    const [seg] = parseDeliveryCell("wa1 sent->delivered 22:13 wamid.A");
    expect(applyWebhookStatus(seg, "read", { timestampSeconds: 1700000100 })).toBe(
      "wa1 sent->read 22:15 wamid.A"
    );
  });
});