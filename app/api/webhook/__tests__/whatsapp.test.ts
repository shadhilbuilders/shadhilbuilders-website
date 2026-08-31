import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { createHmac } from "node:crypto";

// Mock the sheets helpers - the route does one column read + one cell update
vi.mock("@/lib/google-sheets", () => ({
  readDeliveryColumn: vi.fn(),
  updateEnquiryDelivery: vi.fn(),
}));

import { GET, POST } from "@/app/api/webhook/whatsapp/route";
import { readDeliveryColumn, updateEnquiryDelivery } from "@/lib/google-sheets";

const APP_SECRET = "test-app-secret";
const VERIFY_TOKEN = "test-verify-token";

function signedBody(body: string): string {
  return createHmac("sha256", APP_SECRET).update(body).digest("hex");
}

function makePostRequest(body: string, signature?: string): NextRequest {
  const headers = new Headers({ "content-type": "application/json" });
  if (signature !== undefined) {
    headers.set("x-hub-signature-256", `sha256=${signature}`);
  }
  return new NextRequest("https://example.com/api/webhook/whatsapp", {
    method: "POST",
    headers,
    body,
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("WHATSAPP_APP_SECRET", APP_SECRET);
  vi.stubEnv("WHATSAPP_WEBHOOK_VERIFY_TOKEN", VERIFY_TOKEN);
  vi.mocked(readDeliveryColumn).mockResolvedValue([
    {
      row: 5,
      deliveryCell: "wa1 sent wamid.AAA | wa2 failed | cust sent wamid.BBB",
    },
  ]);
  vi.mocked(updateEnquiryDelivery).mockResolvedValue(undefined);
});

describe("GET (Meta subscription verification)", () => {
  it("echoes the challenge on valid verification", async () => {
    const req = new NextRequest(
      `https://example.com/api/webhook/whatsapp?hub.mode=subscribe&hub.verify_token=${VERIFY_TOKEN}&hub.challenge=CHALLENGE_123`
    );
    const res = await GET(req);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("CHALLENGE_123");
  });

  it("rejects a wrong verify token", async () => {
    const req = new NextRequest(
      "https://example.com/api/webhook/whatsapp?hub.mode=subscribe&hub.verify_token=WRONG&hub.challenge=X"
    );
    const res = await GET(req);
    expect(res.status).toBe(403);
  });

  it("rejects when env token not configured", async () => {
    vi.stubEnv("WHATSAPP_WEBHOOK_VERIFY_TOKEN", "");
    const req = new NextRequest(
      `https://example.com/api/webhook/whatsapp?hub.mode=subscribe&hub.verify_token=${VERIFY_TOKEN}&hub.challenge=X`
    );
    const res = await GET(req);
    expect(res.status).toBe(403);
  });
});

describe("POST (status callbacks)", () => {
  const deliveredEvent = {
    object: "whatsapp_business_account",
    entry: [
      {
        changes: [
          {
            field: "messages",
            value: {
              metadata: { phone_number_id: "PHONE_ID", display_phone_number: "1555" },
              statuses: [
                { id: "wamid.AAA", status: "delivered", timestamp: "1700000000", recipient_id: "919025012311" },
              ],
            },
          },
        ],
      },
    ],
  };

  it("rewrites the matched segment and answers 200", async () => {
    const body = JSON.stringify(deliveredEvent);
    const req = makePostRequest(body, signedBody(body));
    const res = await POST(req);

    expect(res.status).toBe(200);
    const json = (await res.json()) as { received: boolean };
    expect(json.received).toBe(true);

    expect(updateEnquiryDelivery).toHaveBeenCalledOnce();
    const [row, cell] = vi.mocked(updateEnquiryDelivery).mock.calls[0];
    expect(row).toBe(5);
    // other segments preserved in place, matched one rewritten (wamid kept)
    expect(cell).toBe("wa1 sent->delivered 22:13 wamid.AAA | wa2 failed | cust sent wamid.BBB");
  });

  it("rejects an invalid signature with 401", async () => {
    const body = JSON.stringify(deliveredEvent);
    const req = makePostRequest(body, "deadbeef");
    const res = await POST(req);
    expect(res.status).toBe(401);
    expect(updateEnquiryDelivery).not.toHaveBeenCalled();
  });

  it("rejects when app secret not configured", async () => {
    vi.stubEnv("WHATSAPP_APP_SECRET", "");
    const body = JSON.stringify(deliveredEvent);
    const req = makePostRequest(body, signedBody(body));
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("answers 200 for unmatched wamid without updating", async () => {
    const event = {
      ...deliveredEvent,
      entry: [
        {
          changes: [
            {
              field: "messages",
              value: {
                ...deliveredEvent.entry[0].changes[0].value,
                statuses: [{ id: "wamid.UNKNOWN", status: "read", timestamp: "1700000000" }],
              },
            },
          ],
        },
      ],
    };
    const body = JSON.stringify(event);
    const req = makePostRequest(body, signedBody(body));
    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(updateEnquiryDelivery).not.toHaveBeenCalled();
  });

  it("writes the error code on failed status callbacks", async () => {
    const event = {
      ...deliveredEvent,
      entry: [
        {
          changes: [
            {
              field: "messages",
              value: {
                ...deliveredEvent.entry[0].changes[0].value,
                statuses: [
                  {
                    id: "wamid.BBB",
                    status: "failed",
                    timestamp: "1700000000",
                    errors: [{ code: 131026, title: "Message Undeliverable" }],
                  },
                ],
              },
            },
          ],
        },
      ],
    };
    const body = JSON.stringify(event);
    const req = makePostRequest(body, signedBody(body));
    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(updateEnquiryDelivery).toHaveBeenCalledOnce();
    const [, cell] = vi.mocked(updateEnquiryDelivery).mock.calls[0];
    expect(cell).toBe("wa1 sent wamid.AAA | wa2 failed | cust failed (code 131026) 22:13 wamid.BBB");
  });

  it("supports a delivered -> read chain on the same wamid", async () => {
    // 1st callback: delivered
    const deliveredBody = JSON.stringify(deliveredEvent);
    await POST(makePostRequest(deliveredBody, signedBody(deliveredBody)));

    // 2nd callback: read - column now holds the rewritten (wamid-bearing) cell
    vi.mocked(readDeliveryColumn).mockResolvedValue([
      {
        row: 5,
        deliveryCell:
          "wa1 sent->delivered 22:13 wamid.AAA | wa2 failed | cust sent wamid.BBB",
      },
    ]);
    const readEvent = {
      ...deliveredEvent,
      entry: [
        {
          changes: [
            {
              field: "messages",
              value: {
                ...deliveredEvent.entry[0].changes[0].value,
                statuses: [{ id: "wamid.AAA", status: "read", timestamp: "1700000100" }],
              },
            },
          ],
        },
      ],
    };
    const readBody = JSON.stringify(readEvent);
    const res = await POST(makePostRequest(readBody, signedBody(readBody)));

    expect(res.status).toBe(200);
    expect(updateEnquiryDelivery).toHaveBeenCalledTimes(2);
    const [, cell] = vi.mocked(updateEnquiryDelivery).mock.calls[1];
    expect(cell).toBe(
      "wa1 sent->read 22:15 wamid.AAA | wa2 failed | cust sent wamid.BBB"
    );
  });

  it("answers 200 for non-messages fields without touching the sheet", async () => {
    const event = {
      object: "whatsapp_business_account",
      entry: [
        {
          changes: [
            {
              field: "template_category_update",
              value: { message_template_id: "123" },
            },
          ],
        },
      ],
    };
    const body = JSON.stringify(event);
    const req = makePostRequest(body, signedBody(body));
    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(updateEnquiryDelivery).not.toHaveBeenCalled();
  });

  it("answers 200 for unparsable bodies", async () => {
    const req = makePostRequest("not json", signedBody("not json"));
    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(updateEnquiryDelivery).not.toHaveBeenCalled();
  });
});