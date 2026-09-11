import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock google-sheets, whatsapp, and the CRM mirror before importing the adapter
vi.mock("@/lib/google-sheets", () => ({
  appendEnquiryRow: vi.fn(),
  updateEnquiryStatuses: vi.fn(),
}));

vi.mock("@/lib/whatsapp", () => ({
  sendWhatsAppEnquiry: vi.fn(),
  sendCustomerConfirmation: vi.fn(),
  toE164: (raw: string) => raw.replace(/[^0-9]/g, ""),
}));

vi.mock("@/lib/enquiry-crm", () => ({
  mirrorEnquiryToCrm: vi.fn(),
}));

import { googleSheetsWhatsAppAdapter } from "@/lib/enquiry-adapter";
import { appendEnquiryRow, updateEnquiryStatuses } from "@/lib/google-sheets";
import { sendWhatsAppEnquiry, sendCustomerConfirmation } from "@/lib/whatsapp";
import { mirrorEnquiryToCrm } from "@/lib/enquiry-crm";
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
  vi.mocked(appendEnquiryRow).mockResolvedValue(7);
  vi.mocked(updateEnquiryStatuses).mockResolvedValue(undefined);
  vi.mocked(sendWhatsAppEnquiry).mockResolvedValue({ status: "sent", wamid: "wamid.INT" });
  vi.mocked(sendCustomerConfirmation).mockResolvedValue({ status: "sent", wamid: "wamid.CUST" });
  // Default: CRM mirror succeeds
  vi.mocked(mirrorEnquiryToCrm).mockResolvedValue({ ok: true });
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
      .mockResolvedValueOnce({ status: "sent", wamid: "wamid.INT" });
    const result = await googleSheetsWhatsAppAdapter.submit(validInput);
    expect(result.ok).toBe(true);
    expect(result.customerWhatsAppStatus).toBe("sent");
  });

  it("still succeeds when WhatsApp #2 fails", async () => {
    vi.mocked(sendWhatsAppEnquiry)
      .mockResolvedValueOnce({ status: "sent", wamid: "wamid.A" })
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

  it("writes final delivery statuses back to the sheet row", async () => {
    vi.mocked(sendWhatsAppEnquiry)
      .mockResolvedValueOnce({ status: "sent", wamid: "wamid.A1" })
      .mockRejectedValueOnce(new Error("WA2 down"));
    vi.mocked(sendCustomerConfirmation).mockResolvedValue({ status: "sent", wamid: "wamid.C1" });

    await googleSheetsWhatsAppAdapter.submit(validInput);

    expect(appendEnquiryRow).toHaveBeenCalledOnce();
    expect(updateEnquiryStatuses).toHaveBeenCalledOnce();
    const [rowNumber, statuses, deliveryCell] = vi.mocked(updateEnquiryStatuses).mock.calls[0];
    expect(rowNumber).toBe(7); // row number reported by the append mock
    expect(statuses).toEqual({
      whatsapp1Status: "sent",
      whatsapp2Status: "failed",
      customerWhatsappStatus: "sent",
    });
    // wamids recorded for the webhook to correlate status callbacks
    expect(deliveryCell).toBe("wa1 sent wamid.A1 | wa2 failed | cust sent wamid.C1");
  });

  it("still succeeds when the status write-back fails", async () => {
    vi.mocked(updateEnquiryStatuses).mockRejectedValueOnce(new Error("Sheets write-back failed"));
    const result = await googleSheetsWhatsAppAdapter.submit(validInput);
    expect(result.ok).toBe(true);
    expect(result.customerWhatsAppStatus).toBe("sent");
  });

  it("skips the status write-back when append did not report a row number", async () => {
    vi.mocked(appendEnquiryRow).mockResolvedValue(0);
    const result = await googleSheetsWhatsAppAdapter.submit(validInput);
    expect(result.ok).toBe(true);
    expect(updateEnquiryStatuses).not.toHaveBeenCalled();
  });

  // -----------------------------------------------------------------------
  // CRM mirror (best-effort, never fails the enquiry)
  // -----------------------------------------------------------------------

  it("mirrors the enquiry to the CRM after a successful Sheets append", async () => {
    const result = await googleSheetsWhatsAppAdapter.submit(validInput);
    expect(result.ok).toBe(true);
    expect(mirrorEnquiryToCrm).toHaveBeenCalledOnce();
  });

  it("does not mirror when the Google Sheets append fails", async () => {
    vi.mocked(appendEnquiryRow).mockRejectedValueOnce(new Error("Sheets API down"));
    const result = await googleSheetsWhatsAppAdapter.submit(validInput);
    expect(result.ok).toBe(false);
    expect(mirrorEnquiryToCrm).not.toHaveBeenCalled();
  });

  it("still succeeds when the CRM mirror fails", async () => {
    vi.mocked(mirrorEnquiryToCrm).mockResolvedValueOnce({
      ok: false,
      error: "CRM rejected with HTTP 400",
    });
    const result = await googleSheetsWhatsAppAdapter.submit(validInput);
    expect(result.ok).toBe(true);
    expect(result.enquiryId).toMatch(/^ENQ-/);
    // WhatsApp flow still ran - the mirror is truly best-effort
    expect(sendWhatsAppEnquiry).toHaveBeenCalledTimes(2);
    expect(sendCustomerConfirmation).toHaveBeenCalledOnce();
  });

  it("still succeeds when the CRM mirror throws (defensive catch)", async () => {
    vi.mocked(mirrorEnquiryToCrm).mockRejectedValueOnce(
      new Error("Network blip"),
    );
    const result = await googleSheetsWhatsAppAdapter.submit(validInput);
    expect(result.ok).toBe(true);
    expect(sendWhatsAppEnquiry).toHaveBeenCalledTimes(2);
  });
});