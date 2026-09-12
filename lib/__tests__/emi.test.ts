import { describe, it, expect } from "vitest";
import { calculateEmi } from "@/lib/emi";

describe("calculateEmi", () => {
  it("computes a standard known-value case", () => {
    // ₹10,00,000 at 9% for 20 years -> well-known reference value (~₹8,997.26/mo)
    const result = calculateEmi({
      principal: 1_000_000,
      annualRatePercent: 9,
      tenureYears: 20,
    });
    expect(result.monthlyEmi).toBeCloseTo(8997.26, 1);
    expect(result.totalPayment).toBeCloseTo(result.monthlyEmi * 240, 1);
    expect(result.totalInterest).toBeCloseTo(result.totalPayment - 1_000_000, 1);
  });

  it("handles the zero-rate edge case as plain equal installments", () => {
    const result = calculateEmi({
      principal: 1_200_000,
      annualRatePercent: 0,
      tenureYears: 10,
    });
    expect(result.monthlyEmi).toBeCloseTo(10_000, 5);
    expect(result.totalInterest).toBe(0);
    expect(result.totalPayment).toBe(1_200_000);
  });

  it("handles a short tenure (1 year, boundary)", () => {
    const result = calculateEmi({
      principal: 120_000,
      annualRatePercent: 12,
      tenureYears: 1,
    });
    expect(result.monthlyEmi).toBeGreaterThan(0);
    expect(result.totalPayment).toBeGreaterThan(120_000);
  });

  it("handles a high down-payment boundary (small principal)", () => {
    // 90% down payment on a ₹1Cr villa -> principal = ₹10L
    const result = calculateEmi({
      principal: 1_000_000,
      annualRatePercent: 9,
      tenureYears: 20,
    });
    expect(Number.isFinite(result.monthlyEmi)).toBe(true);
    expect(result.monthlyEmi).toBeGreaterThan(0);
  });

  it("throws when tenureYears < 1", () => {
    expect(() =>
      calculateEmi({ principal: 100_000, annualRatePercent: 9, tenureYears: 0 })
    ).toThrow("tenureYears must be >= 1");
  });

  it("throws when principal <= 0", () => {
    expect(() =>
      calculateEmi({ principal: 0, annualRatePercent: 9, tenureYears: 5 })
    ).toThrow("principal must be > 0");
  });

  it("throws when annualRatePercent < 0", () => {
    expect(() =>
      calculateEmi({ principal: 100_000, annualRatePercent: -1, tenureYears: 5 })
    ).toThrow("annualRatePercent must be >= 0");
  });
});
