import { describe, it, expect } from "vitest";
import { leadSchema, normalizePhone } from "@/lib/lead";

describe("normalizePhone", () => {
  it("handles +91 prefix", () => {
    expect(normalizePhone("+919876543210")).toBe("919876543210");
  });

  it("handles 91 prefix without +", () => {
    expect(normalizePhone("919876543210")).toBe("919876543210");
  });

  it("handles leading 0 (Indian domestic)", () => {
    expect(normalizePhone("09876543210")).toBe("919876543210");
  });

  it("handles bare 10-digit Indian mobile", () => {
    expect(normalizePhone("9876543210")).toBe("919876543210");
  });

  it("handles spaces and dashes", () => {
    expect(normalizePhone("+91 98765-43210")).toBe("919876543210");
  });

  it("handles parentheses", () => {
    expect(normalizePhone("(+91) 9876543210")).toBe("919876543210");
  });

  it("accepts international numbers", () => {
    expect(normalizePhone("+12025551234")).toBe("12025551234");
  });

  it("rejects garbage input", () => {
    expect(() => normalizePhone("abc")).toThrow();
    expect(() => normalizePhone("123")).toThrow();
    expect(() => normalizePhone("")).toThrow();
  });

  it("rejects too-short numbers (under 7 digits)", () => {
    expect(() => normalizePhone("12345")).toThrow();
  });

  it("accepts 9-digit number as international", () => {
    // 9 digits doesn't match Indian patterns but matches international (7-15 digits)
    expect(normalizePhone("987654321")).toBe("987654321");
  });
});

describe("leadSchema", () => {
  const validInput = {
    fullName: "John Doe",
    phone: "+919876543210",
    requirement: "site-visit",
    contactMethod: "phone" as const,
  };

  it("parses valid input", () => {
    const result = leadSchema.safeParse(validInput);
    expect(result.success).toBe(true);
  });

  it("rejects empty requirement", () => {
    const result = leadSchema.safeParse({ ...validInput, requirement: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain("requirement");
    }
  });

  it("rejects short name", () => {
    const result = leadSchema.safeParse({ ...validInput, fullName: "A" });
    expect(result.success).toBe(false);
  });

  it("rejects invalid email", () => {
    const result = leadSchema.safeParse({ ...validInput, email: "not-an-email" });
    expect(result.success).toBe(false);
  });

  it("accepts empty optional email", () => {
    const result = leadSchema.safeParse({ ...validInput, email: "" });
    expect(result.success).toBe(true);
  });

  it("accepts empty optional whatsapp", () => {
    const result = leadSchema.safeParse({ ...validInput, whatsapp: "" });
    expect(result.success).toBe(true);
  });

  it("rejects honeypot filled (non-empty company)", () => {
    const result = leadSchema.safeParse({ ...validInput, company: "spam bot" });
    expect(result.success).toBe(false);
  });

  it("accepts empty honeypot", () => {
    const result = leadSchema.safeParse({ ...validInput, company: "" });
    expect(result.success).toBe(true);
  });

  it("defaults contactMethod to phone", () => {
    const { contactMethod, ...rest } = validInput;
    const result = leadSchema.safeParse(rest);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.contactMethod).toBe("phone");
    }
  });

  it("defaults whatsappOptIn to false", () => {
    const result = leadSchema.safeParse(validInput);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.whatsappOptIn).toBe(false);
    }
  });

  it("rejects name over 100 chars", () => {
    const result = leadSchema.safeParse({ ...validInput, fullName: "A".repeat(101) });
    expect(result.success).toBe(false);
  });

  it("rejects message over 2000 chars", () => {
    const result = leadSchema.safeParse({ ...validInput, message: "A".repeat(2001) });
    expect(result.success).toBe(false);
  });
});

describe("leadSchema phoneCountry", () => {
  const base = {
    fullName: "John Doe",
    requirement: "site-visit",
    contactMethod: "phone" as const,
  };

  it("accepts a 9-digit UAE number when the country is AE", () => {
    const result = leadSchema.safeParse({ ...base, phone: "501234567", phoneCountry: "AE" });
    expect(result.success).toBe(true);
  });

  it("accepts an 8-digit Singapore number when the country is SG", () => {
    const result = leadSchema.safeParse({ ...base, phone: "81234567", phoneCountry: "SG" });
    expect(result.success).toBe(true);
  });

  it("keeps the 10-digit floor when no country is sent", () => {
    const result = leadSchema.safeParse({ ...base, phone: "501234567" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(["phone"]);
      expect(result.error.issues[0].message).toContain("10-digit");
    }
  });

  it("uppercases the country code", () => {
    const result = leadSchema.safeParse({ ...base, phone: "501234567", phoneCountry: "ae" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.phoneCountry).toBe("AE");
  });

  it("rejects a code that is not a country", () => {
    const result = leadSchema.safeParse({ ...base, phone: "501234567", phoneCountry: "ZZ" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(["phoneCountry"]);
    }
  });

  it("rejects an Indian number that is too long even with a country", () => {
    const result = leadSchema.safeParse({ ...base, phone: "1".repeat(16), phoneCountry: "IN" });
    expect(result.success).toBe(false);
  });
});