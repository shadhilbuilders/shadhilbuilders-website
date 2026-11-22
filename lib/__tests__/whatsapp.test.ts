import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  sendTemplateMessage,
  sendWhatsAppEnquiry,
  sendCustomerConfirmation,
  toE164,
  toWhatsAppRecipient,
} from "@/lib/whatsapp";

// Mock global fetch
const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

// Mock env vars
beforeEach(() => {
  vi.stubEnv("WHATSAPP_ACCESS_TOKEN", "test-token");
  vi.stubEnv("WHATSAPP_PHONE_NUMBER_ID", "test-phone-id");
  vi.stubEnv("WHATSAPP_INTERNAL_TEMPLATE_NAME", "internal_enquiry");
  vi.stubEnv("WHATSAPP_CUSTOMER_TEMPLATE_NAME", "customer_enquiry_confirmation");
  vi.stubEnv("WHATSAPP_TEMPLATE_LANGUAGE", "en");
  vi.stubEnv("WHATSAPP_BROCHURE_URL", "https://example.com/brochure.pdf");
  mockFetch.mockReset();
});

describe("toE164", () => {
  it("strips + and non-digits", () => {
    expect(toE164("+91 98765-43210")).toBe("919876543210");
    expect(toE164("+12025551234")).toBe("12025551234");
  });
});

describe("toWhatsAppRecipient", () => {
  it("always prefixes the country code with +", () => {
    expect(toWhatsAppRecipient("919876543210")).toBe("+919876543210");
    expect(toWhatsAppRecipient("+91 98765-43210")).toBe("+919876543210");
    expect(toWhatsAppRecipient("91 98765 43210")).toBe("+919876543210");
    expect(toWhatsAppRecipient("+12025551234")).toBe("+12025551234");
  });

  it("never doubles an existing +", () => {
    expect(toWhatsAppRecipient("+919025012311")).toBe("+919025012311");
  });

  it("stays empty for an empty number instead of emitting a bare +", () => {
    expect(toWhatsAppRecipient("")).toBe("");
    expect(toWhatsAppRecipient("   ")).toBe("");
  });
});

describe("sendTemplateMessage", () => {
  it("sends a template message and returns sent", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      text: () => Promise.resolve("{}"),
      json: () => Promise.resolve({ messages: [{ id: "wamid.X", message_status: "accepted" }] }),
    });
    const result = await sendTemplateMessage("919876543210", "test_template", [
      { type: "text", text: "hello" },
    ]);
    expect(result.status).toBe("sent");
    expect(result.wamid).toBe("wamid.X");
    expect(mockFetch).toHaveBeenCalledOnce();
    const [url, opts] = mockFetch.mock.calls[0];
    expect(url).toContain("test-phone-id");
    expect(opts.headers.Authorization).toBe("Bearer test-token");
    const body = JSON.parse(opts.body);
    expect(body.to).toBe("+919876543210");
    expect(body.template.name).toBe("test_template");
    expect(body.template.components[0].parameters[0].text).toBe("hello");
  });

  it("throws when Meta returns 200 with message_status failed", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      text: () => Promise.resolve("{}"),
      json: () =>
        Promise.resolve({
          messages: [
            {
              id: "wamid.Y",
              message_status: "failed",
              errors: [{ code: 131030, title: "Recipient phone number not in allowed list" }],
            },
          ],
        }),
    });
    await expect(
      sendTemplateMessage("919876543210", "test_template", [{ type: "text", text: "x" }])
    ).rejects.toThrow(/131030/);
  });

  it("throws on API error", async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 401, text: () => Promise.resolve("Unauthorized") });
    await expect(
      sendTemplateMessage("919876543210", "test_template", [{ type: "text", text: "x" }])
    ).rejects.toThrow("WhatsApp API error 401");
  });

  it("throws when access token not configured", async () => {
    vi.stubEnv("WHATSAPP_ACCESS_TOKEN", "");
    await expect(
      sendTemplateMessage("919876543210", "test", [{ type: "text", text: "x" }])
    ).rejects.toThrow("WHATSAPP_ACCESS_TOKEN not configured");
  });
});

describe("sendWhatsAppEnquiry", () => {
  it("sends 4 parameters to internal template", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      text: () => Promise.resolve("{}"),
      json: () => Promise.resolve({ messages: [{ id: "wamid.T", message_status: "accepted" }] }),
    });
    await sendWhatsAppEnquiry("919025012311", {
      enquiryId: "ENQ-20260826-A3F9",
      fullName: "John Doe",
      phone: "919876543210",
      whatsapp: "919876543210",
      email: "john@example.com",
      requirement: "site-visit",
      message: "Interested in 3BHK",
      contactMethod: "phone",
      preferredDate: "2026-09-01",
      preferredTime: "10:00",
    });
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.template.name).toBe("internal_enquiry");
    const params = body.template.components[0].parameters;
    expect(params).toHaveLength(4);
    expect(params[0].text).toBe("John Doe");
    expect(params[1].text).toBe("+919876543210");
    expect(params[2].text).toBe("site-visit");
    expect(params[3].text).toBe("ENQ-20260826-A3F9");
  });

  it("works with only required fields", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      text: () => Promise.resolve("{}"),
      json: () => Promise.resolve({ messages: [{ id: "wamid.T", message_status: "accepted" }] }),
    });
    await sendWhatsAppEnquiry("919025012311", {
      enquiryId: "ENQ-20260826-A3F9",
      fullName: "John",
      phone: "919876543210",
      requirement: "pricing",
      contactMethod: "whatsapp",
    });
    const params = JSON.parse(mockFetch.mock.calls[0][1].body).template.components[0].parameters;
    expect(params).toHaveLength(4);
    expect(params[0].text).toBe("John");
    expect(params[1].text).toBe("+919876543210");
    expect(params[2].text).toBe("pricing");
    expect(params[3].text).toBe("ENQ-20260826-A3F9");
  });
});

describe("sendCustomerConfirmation", () => {
  it("sends 2 body parameters (firstName + enquiryId) with document header", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      text: () => Promise.resolve("{}"),
      json: () => Promise.resolve({ messages: [{ id: "wamid.T", message_status: "accepted" }] }),
    });
    await sendCustomerConfirmation("919876543210", {
      enquiryId: "ENQ-20260826-A3F9",
      fullName: "Jane Smith",
      phone: "919876543210",
      requirement: "site-visit",
      contactMethod: "whatsapp",
    });
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.template.name).toBe("customer_enquiry_confirmation");
    // The customer's number reaches Meta with its "+", like every send.
    expect(body.to).toBe("+919876543210");
    const components = body.template.components;
    // Header component (document) should be first
    expect(components[0].type).toBe("header");
    expect(components[0].parameters[0].type).toBe("document");
    expect(components[0].parameters[0].document.link).toBe("https://example.com/brochure.pdf");
    expect(components[0].parameters[0].document.filename).toBe("Shadhil_Metro_Heights_Brochure.pdf");
    // Body component should be second
    const params = components[1].parameters;
    expect(params).toHaveLength(2);
    expect(params[0].text).toBe("Jane"); // first name only
    expect(params[1].text).toBe("ENQ-20260826-A3F9");
  });

  it("works without brochure URL (no header component)", async () => {
    vi.stubEnv("WHATSAPP_BROCHURE_URL", "");
    mockFetch.mockResolvedValueOnce({
      ok: true,
      text: () => Promise.resolve("{}"),
      json: () => Promise.resolve({ messages: [{ id: "wamid.T", message_status: "accepted" }] }),
    });
    await sendCustomerConfirmation("919876543210", {
      enquiryId: "ENQ-20260826-A3F9",
      fullName: "Jane Smith",
      phone: "919876543210",
      requirement: "site-visit",
      contactMethod: "whatsapp",
    });
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    const components = body.template.components;
    // No header, only body component
    expect(components).toHaveLength(1);
    expect(components[0].type).toBe("body");
  });
});