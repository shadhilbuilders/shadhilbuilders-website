import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the supabase-server factory before importing the mirror
vi.mock("@/lib/supabase-server", () => ({
  getSupabaseServerClient: vi.fn(),
}));

import { getSupabaseServerClient } from "@/lib/supabase-server";
import {
  buildEnquiryMirrorRow,
  mirrorEnquiryToSupabase,
  type EnquiryMirrorRow,
} from "@/lib/enquiry-supabase";
import type { EnquiryInput } from "@/lib/enquiry-types";

const fromChain = {
  insert: vi.fn().mockReturnThis(),
  select: vi.fn().mockReturnThis(),
  single: vi.fn(),
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getSupabaseServerClient).mockReturnValue({
    from: () => fromChain,
  } as never);
});

describe("buildEnquiryMirrorRow", () => {
  it("copies every EnquiryInput field to the mirror row", () => {
    const input: EnquiryInput = {
      fullName: "Jane Doe",
      phone: "919876543210",
      whatsapp: "919876543210",
      email: "jane@example.com",
      requirement: "pricing",
      message: "Need 3BHK pricing",
      contactMethod: "whatsapp",
      whatsappOptIn: true,
      preferredDate: "2026-10-01",
      preferredTime: "10:30",
      source: "google-ads",
      utmSource: "google",
      utmMedium: "cpc",
      utmCampaign: "metro-heights",
      utmTerm: "3bhk",
      utmContent: "ad-1",
    };
    const row = buildEnquiryMirrorRow({
      enquiryId: "ENQ-TEST1234",
      submittedAt: "2026-09-01T12:00:00.000Z",
      sheetRowNumber: 42,
      input,
    });
    expect(row).toEqual({
      enquiryId: "ENQ-TEST1234",
      submittedAt: "2026-09-01T12:00:00.000Z",
      fullName: "Jane Doe",
      phone: "919876543210",
      whatsapp: "919876543210",
      email: "jane@example.com",
      requirement: "pricing",
      message: "Need 3BHK pricing",
      contactMethod: "whatsapp",
      preferredDate: "2026-10-01",
      preferredTime: "10:30",
      source: "google-ads",
      utmSource: "google",
      utmMedium: "cpc",
      utmCampaign: "metro-heights",
      utmTerm: "3bhk",
      utmContent: "ad-1",
      status: "New",
      sheetRowNumber: 42,
    });
  });

  it("defaults source to 'website' when missing", () => {
    const input: EnquiryInput = {
      fullName: "No Source",
      phone: "919876543210",
      requirement: "brochure",
      contactMethod: "email",
    };
    const row = buildEnquiryMirrorRow({
      enquiryId: "ENQ-X",
      submittedAt: "2026-09-01T00:00:00.000Z",
      sheetRowNumber: 1,
      input,
    });
    expect(row.source).toBe("website");
  });
});

describe("mirrorEnquiryToSupabase", () => {
  const validRow: EnquiryMirrorRow = {
    enquiryId: "ENQ-VERIFY01",
    submittedAt: "2026-09-01T00:00:00.000Z",
    fullName: "Verify Bot",
    phone: "919876543210",
    requirement: "site-visit",
    contactMethod: "phone",
    source: "website",
    status: "New",
    sheetRowNumber: 99,
  };

  it("inserts into public.enquiries and returns ok:true on success", async () => {
    fromChain.single.mockResolvedValueOnce({
      data: { enquiry_id: "ENQ-VERIFY01" },
      error: null,
    });
    const result = await mirrorEnquiryToSupabase(validRow);
    expect(result).toEqual({ ok: true });
    expect(fromChain.insert).toHaveBeenCalledOnce();
    const inserted = fromChain.insert.mock.calls[0][0];
    // The insert payload uses snake_case column names matching the SQL
    expect(inserted.enquiry_id).toBe("ENQ-VERIFY01");
    expect(inserted.full_name).toBe("Verify Bot");
    expect(inserted.contact_method).toBe("phone");
    expect(inserted.sheet_row_number).toBe(99);
    // synced_at is intentionally not passed - the SQL DEFAULT fills it
    expect(inserted.synced_at).toBeUndefined();
  });

  it("returns ok:false when the insert reports an error (no throw)", async () => {
    fromChain.single.mockResolvedValueOnce({
      data: null,
      error: { message: "Could not find the table 'public.enquiries' in the schema cache" },
    });
    const result = await mirrorEnquiryToSupabase(validRow);
    expect(result).toEqual({
      ok: false,
      error: "Could not find the table 'public.enquiries' in the schema cache",
    });
  });

  it("returns ok:false when getSupabaseServerClient throws (no throw)", async () => {
    vi.mocked(getSupabaseServerClient).mockImplementationOnce(() => {
      throw new Error("SUPABASE_URL not set");
    });
    const result = await mirrorEnquiryToSupabase(validRow);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe("SUPABASE_URL not set");
    }
  });

  it("converts null/undefined optional fields to null in the insert", async () => {
    fromChain.single.mockResolvedValueOnce({
      data: { enquiry_id: "ENQ-MIN" },
      error: null,
    });
    await mirrorEnquiryToSupabase({
      enquiryId: "ENQ-MIN",
      submittedAt: "2026-09-01T00:00:00.000Z",
      fullName: "Minimal",
      phone: "919876543210",
      requirement: "other",
      contactMethod: "phone",
    });
    const inserted = fromChain.insert.mock.calls[0][0];
    expect(inserted.whatsapp).toBeNull();
    expect(inserted.email).toBeNull();
    expect(inserted.message).toBeNull();
    expect(inserted.preferred_date).toBeNull();
    expect(inserted.preferred_time).toBeNull();
    expect(inserted.utm_source).toBeNull();
    expect(inserted.sheet_row_number).toBeNull();
  });
});
