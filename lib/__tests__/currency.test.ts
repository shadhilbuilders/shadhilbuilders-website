import { describe, it, expect } from "vitest";
import { formatIndianCurrency, roundIndianCurrency } from "@/lib/currency";

describe("roundIndianCurrency", () => {
  it("rounds to nearest rupee by default", () => {
    expect(roundIndianCurrency(96431.6)).toBe(96432);
  });

  it("rounds to nearest thousand when asked", () => {
    expect(roundIndianCurrency(1_234_567, "thousand")).toBe(1_235_000);
  });
});

describe("formatIndianCurrency", () => {
  it("formats sub-lakh amounts as plain comma-grouped rupees", () => {
    expect(formatIndianCurrency(96432)).toBe("₹96,432");
  });

  it("formats lakh-range amounts with L suffix", () => {
    expect(formatIndianCurrency(9_100_000)).toBe("₹91.00L");
  });

  it("formats crore-range amounts with Cr suffix", () => {
    expect(formatIndianCurrency(24_700_000)).toBe("₹2.47Cr");
  });

  it("formats exactly one lakh as the L boundary, not plain rupees", () => {
    expect(formatIndianCurrency(100_000)).toBe("₹1.00L");
  });

  it("formats exactly one crore as the Cr boundary, not L", () => {
    expect(formatIndianCurrency(10_000_000)).toBe("₹1.00Cr");
  });

  it("rounds to nearest thousand when precision is thousand", () => {
    expect(formatIndianCurrency(1_213_456, "thousand")).toBe("₹12.13L");
  });

  it("never renders paise", () => {
    expect(formatIndianCurrency(1234.99)).not.toContain(".99");
  });

  it("handles zero", () => {
    expect(formatIndianCurrency(0)).toBe("₹0");
  });
});
