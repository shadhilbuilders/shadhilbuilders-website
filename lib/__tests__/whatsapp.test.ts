import { describe, it, expect, vi, beforeEach } from "vitest";
import { sendTemplateMessage, sendWhatsAppEnquiry, sendCustomerConfirmation, toE164 } from "@/lib/whatsapp";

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
  mockFetch.mockReset();
});

describe("toE164", () => {
  it("strips + and non-digits", () => {
    expect(toE164("+91 98765-43210")).toBe("919876543210");
    expect(toE164("+12025551234")).toBe("12025551234");
  });
});

describe("sendTemplateMessage", () => {
  it("sends a template message and returns sent", async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, text: () => Promise.resolve("{}") });
    const result = await sendTemplateMessage("919876543210", "test_template", [
      { type: "text", text: "hello" },
    ]);
    expect(result).toBe("sent");
    expect(mockFetch).toHaveBeenCalledOnce();
    const [url, opts] = mockFetch.mock.calls[0];
    expect(url).toContain("test-phone-id");
    expect(opts.headers.Authorization).toBe("Bearer test-token");
    const body = JSON.parse(opts.body);
    expect(body.to).toBe("919876543210");
    expect(body.template.name).toBe("test_template");
    expect(body.template.components[0].parameters[0].text).toBe("hello");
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
  it("sends 10 parameters to internal template", async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, text: () => Promise.resolve("{}") });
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
    expect(params).toHaveLength(10);
    expect(params[0].text).toBe("ENQ-20260826-A3F9");
    expect(params[1].text).toBe("John Doe");
  });

  it("uses dash for missing optional fields", async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, text: () => Promise.resolve("{}") });
    await sendWhatsAppEnquiry("919025012311", {
      enquiryId: "ENQ-20260826-A3F9",
      fullName: "John",
      phone: "919876543210",
      requirement: "pricing",
      contactMethod: "whatsapp",
    });
    const params = JSON.parse(mockFetch.mock.calls[0][1].body).template.components[0].parameters;
    expect(params[3].text).toBe("—"); // whatsapp
    expect(params[4].text).toBe("—"); // email
    expect(params[8].text).toBe("—"); // preferredDate
  });
});

describe("sendCustomerConfirmation", () => {
  it("sends 2 parameters (firstName + enquiryId)", async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, text: () => Promise.resolve("{}") });
    await sendCustomerConfirmation("919876543210", {
      enquiryId: "ENQ-20260826-A3F9",
      fullName: "Jane Smith",
      phone: "919876543210",
      requirement: "site-visit",
      contactMethod: "whatsapp",
    });
    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.template.name).toBe("customer_enquiry_confirmation");
    const params = body.template.components[0].parameters;
    expect(params).toHaveLength(2);
    expect(params[0].text).toBe("Jane"); // first name only
    expect(params[1].text).toBe("ENQ-20260826-A3F9");
  });
});