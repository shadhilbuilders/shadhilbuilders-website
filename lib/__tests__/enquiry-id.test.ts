import { describe, it, expect } from "vitest";
import { generateEnquiryId } from "@/lib/enquiry-id";

describe("generateEnquiryId", () => {
  it("matches the ENQ-YYYYMMDD-XXXXXX format", () => {
    const id = generateEnquiryId(new Date("2026-08-26T12:00:00Z"));
    expect(id).toMatch(/^ENQ-20260826-[A-Z0-9]{6}$/);
  });

  it("uses the provided date", () => {
    const id = generateEnquiryId(new Date("2025-01-15T00:00:00Z"));
    expect(id).toContain("20250115");
  });

  it("uses UTC date", () => {
    // 2026-12-31 23:00 UTC → 20261231 in UTC
    const id = generateEnquiryId(new Date("2026-12-31T23:00:00Z"));
    expect(id).toContain("20261231");
  });

  it("generates unique IDs (1000 iterations)", () => {
    const ids = new Set<string>();
    for (let i = 0; i < 1000; i++) {
      ids.add(generateEnquiryId());
    }
    expect(ids.size).toBe(1000);
  });

  it("has a 6-character suffix", () => {
    const id = generateEnquiryId();
    const parts = id.split("-");
    expect(parts).toHaveLength(3);
    expect(parts[2]).toHaveLength(6);
  });
});