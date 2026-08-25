import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock google-sheets and whatsapp before importing the adapter
vi.mock("@/lib/google-sheets", () => ({
  appendEnquiryRow: vi.fn(),
}));

vi.mock("@/lib/whatsapp", () => ({
  sendWhatsAppEnquiry: vi.fn(),
  sendCustomerConfirmation: vi.fn(),
  toE164: (raw: string) => raw.replace(/[^0-9]/g, ""),
}));

import { googleSheetsWhatsAppAdapter } from "@/lib/enquiry-adapter";
import { appendEnquiryRow } from "@/lib/google-sheets";
import { sendWhatsAppEnquiry, sendCustomerConfirmation } from "@/lib/whatsapp";
import type { EnquiryInput } from "@/lib/enquiry-types";

const validInput: EnquiryInput = {
  fullName: "John Doe",
  phone: "919876543210",
  whatsapp: "919876543210",
  email: "john@example.com",
  requirement: "site-visit",
  message: "Interested",
  contactMethod: "phone",
  whatsappOptIn: true,
  source: "website",
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("WHATSAPP_RECIPIENT_1", "919025012311");
  vi.stubEnv("WHATSAPP_RECIPIENT_2", "917094567877");
  vi.mocked(appendEnquiryRow).mockResolvedValue(undefined);
  vi.mocked(sendWhatsAppEnquiry).mockResolvedValue("sent");
  vi.mocked(sendCustomerConfirmation).mockResolvedValue("sent");
});

describe("googleSheetsWhatsAppAdapter", () => {
  it("saves to Google Sheets and sends all WhatsApp messages", async () => {
    const result = await googleSheetsWhatsAppAdapter.submit(validInput);
    expect(result.ok).toBe(true);
    expect(result.enquiryId).toMatch(/^ENQ-/);
    expect(result.customerWhatsAppStatus).toBe("sent");
    expect(appendEnquiryRow).toHaveBeenCalledOnce();
    expect(sendWhatsAppEnquiry).toHaveBeenCalledTimes(2); // two internal
    expect(sendCustomerConfirmation).toHaveBeenCalledOnce();
  });

  it("returns error when Google Sheets fails", async () => {
    vi.mocked(appendEnquiryRow).mockRejectedValueOnce(new Error("Sheets API down"));
    const result = await googleSheetsWhatsAppAdapter.submit(validInput);
    expect(result.ok).toBe(false);
    expect(result.error).toBe("Failed to save enquiry");
    expect(sendWhatsAppEnquiry).not.toHaveBeenCalled();
  });

  it("skips customer WhatsApp when no WhatsApp number", async () => {
    const result = await googleSheetsWhatsAppAdapter.submit({
      ...validInput,
      whatsapp: undefined,
      whatsappOptIn: true,
    });
    expect(result.ok).toBe(true);
    expect(result.customerWhatsAppStatus).toBe("skipped");
    expect(sendCustomerConfirmation).not.toHaveBeenCalled();
  });

  it("skips customer WhatsApp when no opt-in", async () => {
    const result = await googleSheetsWhatsAppAdapter.submit({
      ...validInput,
      whatsappOptIn: false,
    });
    expect(result.ok).toBe(true);
    expect(result.customerWhatsAppStatus).toBe("skipped");
    expect(sendCustomerConfirmation).not.toHaveBeenCalled();
  });

  it("still succeeds when WhatsApp #1 fails", async () => {
    vi.mocked(sendWhatsAppEnquiry)
      .mockRejectedValueOnce(new Error("WA1 down"))
      .mockResolvedValueOnce("sent");
    const result = await googleSheetsWhatsAppAdapter.submit(validInput);
    expect(result.ok).toBe(true);
    expect(result.customerWhatsAppStatus).toBe("sent");
  });

  it("still succeeds when WhatsApp #2 fails", async () => {
    vi.mocked(sendWhatsAppEnquiry)
      .mockResolvedValueOnce("sent")
      .mockRejectedValueOnce(new Error("WA2 down"));
    const result = await googleSheetsWhatsAppAdapter.submit(validInput);
    expect(result.ok).toBe(true);
  });

  it("still succeeds when customer WhatsApp fails", async () => {
    vi.mocked(sendCustomerConfirmation).mockRejectedValueOnce(new Error("Customer WA failed"));
    const result = await googleSheetsWhatsAppAdapter.submit(validInput);
    expect(result.ok).toBe(true);
    expect(result.customerWhatsAppStatus).toBe("failed");
  });

  it("still succeeds when ALL WhatsApp notifications fail", async () => {
    vi.mocked(sendWhatsAppEnquiry).mockRejectedValue(new Error("WA down"));
    vi.mocked(sendCustomerConfirmation).mockRejectedValueOnce(new Error("Customer WA down"));
    const result = await googleSheetsWhatsAppAdapter.submit(validInput);
    expect(result.ok).toBe(true);
    expect(result.customerWhatsAppStatus).toBe("failed");
    expect(appendEnquiryRow).toHaveBeenCalledOnce(); // Google still saved
  });

  it("sends to both configured recipients", async () => {
    await googleSheetsWhatsAppAdapter.submit(validInput);
    const calls = vi.mocked(sendWhatsAppEnquiry).mock.calls;
    expect(calls[0][0]).toBe("919025012311"); // recipient 1
    expect(calls[1][0]).toBe("917094567877"); // recipient 2
  });

  it("skips internal WA when recipient env vars not set", async () => {
    vi.stubEnv("WHATSAPP_RECIPIENT_1", "");
    vi.stubEnv("WHATSAPP_RECIPIENT_2", "");
    const result = await googleSheetsWhatsAppAdapter.submit(validInput);
    expect(result.ok).toBe(true);
    expect(sendWhatsAppEnquiry).not.toHaveBeenCalled();
  });

  it("generates a unique enquiry ID", async () => {
    const r1 = await googleSheetsWhatsAppAdapter.submit(validInput);
    const r2 = await googleSheetsWhatsAppAdapter.submit(validInput);
    expect(r1.enquiryId).not.toBe(r2.enquiryId);
  });
});