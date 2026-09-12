import { describe, it, expect } from "vitest";
import {
  parsePriceInput,
  formatPriceInput,
  countDigitsBeforeCursor,
  cursorIndexForDigitCount,
} from "@/lib/price-input-format";

describe("parsePriceInput", () => {
  it("parses a plain digit string", () => {
    expect(parsePriceInput("1210000")).toBe(1_210_000);
  });

  it("strips commas and currency symbols", () => {
    expect(parsePriceInput("₹12,10,000")).toBe(1_210_000);
  });

  it("strips a pasted lakh/crore-style string down to its digits", () => {
    expect(parsePriceInput("₹1.21Cr")).toBe(121);
  });

  it("returns null for empty input", () => {
    expect(parsePriceInput("")).toBeNull();
  });

  it("returns null for non-numeric input", () => {
    expect(parsePriceInput("abc")).toBeNull();
  });
});

describe("formatPriceInput", () => {
  it("formats with Indian digit grouping", () => {
    expect(formatPriceInput(1_210_000)).toBe("12,10,000");
  });

  it("formats small numbers without grouping", () => {
    expect(formatPriceInput(500)).toBe("500");
  });

  it("truncates decimals", () => {
    expect(formatPriceInput(1210000.99)).toBe("12,10,000");
  });

  it("returns empty string for negative or non-finite input", () => {
    expect(formatPriceInput(-5)).toBe("");
    expect(formatPriceInput(NaN)).toBe("");
  });
});

describe("countDigitsBeforeCursor", () => {
  it("counts only digit characters up to the cursor", () => {
    expect(countDigitsBeforeCursor("12,10,000", 2)).toBe(2);
    expect(countDigitsBeforeCursor("12,10,000", 3)).toBe(2); // comma doesn't count
    expect(countDigitsBeforeCursor("12,10,000", 5)).toBe(4);
  });

  it("returns 0 for cursor at start", () => {
    expect(countDigitsBeforeCursor("12,10,000", 0)).toBe(0);
  });
});

describe("cursorIndexForDigitCount", () => {
  it("round-trips with countDigitsBeforeCursor after inserting a digit", () => {
    // User has "12,10,000" with cursor after "12" (2 digits before cursor),
    // types "3" -> raw becomes "123,10,000"... but formatting is applied to
    // the reparsed number "12310000" -> "1,23,10,000". 3 digits should now
    // precede the cursor.
    const formatted = formatPriceInput(12_310_000);
    const idx = cursorIndexForDigitCount(formatted, 3);
    expect(formatted.slice(0, idx).replace(/\D/g, "").length).toBe(3);
  });

  it("clamps to end when digit count exceeds available digits", () => {
    const formatted = "1,000";
    expect(cursorIndexForDigitCount(formatted, 99)).toBe(formatted.length);
  });

  it("returns 0 when digitsBeforeCursor is 0", () => {
    expect(cursorIndexForDigitCount("1,000", 0)).toBe(0);
  });
});
