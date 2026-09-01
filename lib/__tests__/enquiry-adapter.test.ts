import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock google-sheets and whatsapp before importing the adapter
vi.mock("@/lib/google-sheets", () => ({
  appendEnquiryRow: vi.fn(),
  updateEnquiryStatuses: vi.fn(),
}));

vi.mock("@/lib/whatsapp", () => ({
  sendWhatsAppEnquiry: vi.fn(),
  sendCustomerConfirmation: vi.fn(),
  toE164: (raw: string) => raw.replace(/[^0-9]/g, ""),
}));

// Mock the Supabase mirror so the adapter test runs without a real
// service-role key. The mirror itself is tested in
// lib/__tests__/enquiry-supabase.test.ts.
vi.mock("@/lib/enquiry-supabase", () => ({
  buildEnquiryMirrorRow: vi.fn((args) => ({
    enquiryId: args.enquiryId,
    submittedAt: args.submittedAt,
    fullName: args.input.fullName,
    phone: args.input.phone,
    requirement: args.input.requirement,
    contactMethod: args.input.contactMethod,
    source: args.input.source ?? "website",
    status: "New",
    sheetRowNumber: args.sheetRowNumber,
  })),
  mirrorEnquiryToSupabase: vi.fn(),
}));

import { googleSheetsWhatsAppAdapter } from "@/lib/enquiry-adapter";
import { appendEnquiryRow, updateEnquiryStatuses } from "@/lib/google-sheets";
import { sendWhatsAppEnquiry, sendCustomerConfirmation } from "@/lib/whatsapp";
import { mirrorEnquiryToSupabase } from "@/lib/enquiry-supabase";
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
  // Default: Supabase mirror succeeds
  vi.mocked(mirrorEnquiryToSupabase).mockResolvedValue({ ok: true });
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
  // Supabase mirror (best-effort, never fails the enquiry)
  // -----------------------------------------------------------------------

  it("mirrors the enquiry to Supabase after a successful Sheets append", async () => {
    const result = await googleSheetsWhatsAppAdapter.submit(validInput);
    expect(result.ok).toBe(true);
    expect(mirrorEnquiryToSupabase).toHaveBeenCalledOnce();
    // The mirror row uses the SAME enquiryId the sheet got
    const mirrorRow = vi.mocked(mirrorEnquiryToSupabase).mock.calls[0][0];
    expect(mirrorRow.enquiryId).toBe(result.enquiryId);
    // The mirror row records the sheet row number for correlation
    expect(mirrorRow.sheetRowNumber).toBe(7);
  });

  it("does not mirror when the Google Sheets append fails", async () => {
    vi.mocked(appendEnquiryRow).mockRejectedValueOnce(new Error("Sheets API down"));
    const result = await googleSheetsWhatsAppAdapter.submit(validInput);
    expect(result.ok).toBe(false);
    expect(mirrorEnquiryToSupabase).not.toHaveBeenCalled();
  });

  it("still succeeds when the Supabase mirror fails", async () => {
    vi.mocked(mirrorEnquiryToSupabase).mockResolvedValueOnce({
      ok: false,
      error: "Could not find the table 'public.enquiries' in the schema cache",
    });
    const result = await googleSheetsWhatsAppAdapter.submit(validInput);
    expect(result.ok).toBe(true);
    expect(result.enquiryId).toMatch(/^ENQ-/);
    // WhatsApp flow still ran - the mirror is truly best-effort
    expect(sendWhatsAppEnquiry).toHaveBeenCalledTimes(2);
    expect(sendCustomerConfirmation).toHaveBeenCalledOnce();
  });

  it("still succeeds when the Supabase mirror throws (defensive catch)", async () => {
    vi.mocked(mirrorEnquiryToSupabase).mockRejectedValueOnce(
      new Error("Network blip"),
    );
    const result = await googleSheetsWhatsAppAdapter.submit(validInput);
    expect(result.ok).toBe(true);
    expect(sendWhatsAppEnquiry).toHaveBeenCalledTimes(2);
  });
});