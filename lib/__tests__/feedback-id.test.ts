import { describe, it, expect } from "vitest";
import { generateFeedbackId, generateEnquiryId, generateReferenceId } from "@/lib/enquiry-id";

describe("generateFeedbackId", () => {
  it("has FB prefix + UTC date + 6-char suffix", () => {
    const id = generateFeedbackId(new Date("2026-08-31T00:00:00Z"));
    expect(id).toMatch(/^FB-20260831-[A-Z0-9]{6}$/);
  });
});

describe("generateReferenceId (shared)", () => {
  it("honors custom prefixes", () => {
    expect(generateReferenceId("X", new Date("2026-01-01T00:00:00Z"))).toMatch(
      /^X-20260101-[A-Z0-9]{6}$/
    );
  });
});

describe("generateEnquiryId (regression guard)", () => {
  it("keeps the existing ENQ format unchanged", () => {
    expect(generateEnquiryId(new Date("2026-08-31T00:00:00Z"))).toMatch(
      /^ENQ-20260831-[A-Z0-9]{6}$/
    );
  });
});