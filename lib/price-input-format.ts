// Cursor-position-safe Indian comma-grouping for a plain <input type="text">
// price field. A native <input type="number"> strips formatting entirely
// (browsers reject "1,21,00,000" as a number), so the price field is a text
// input with these helpers doing the formatting-as-you-type.

/**
 * Parse a formatted or raw price string into a number.
 * Strips everything except digits (commas, ₹, spaces, letters). Returns
 * `null` for empty/non-numeric input so callers can fall back to the last
 * valid value instead of rendering `NaN`.
 */
export function parsePriceInput(text: string): number | null {
  const digitsOnly = text.replace(/\D/g, "");
  if (digitsOnly.length === 0) return null;
  const value = Number(digitsOnly);
  return Number.isFinite(value) ? value : null;
}

/**
 * Format a non-negative integer amount as an Indian comma-grouped digit
 * string (no currency symbol, no decimals) - e.g. `1210000` -> `"12,10,000"`.
 * Uses the native `Intl`-backed `toLocaleString("en-IN")` rather than a
 * hand-rolled grouping regex.
 */
export function formatPriceInput(value: number): string {
  if (!Number.isFinite(value) || value < 0) return "";
  return Math.trunc(value).toLocaleString("en-IN");
}

/**
 * Count how many digit characters appear at or before `cursorIndex` in
 * `text` (ignores commas/symbols). Call this on the OLD text + OLD cursor
 * position, before reformatting, to know where the cursor should land in
 * the newly-formatted string.
 */
export function countDigitsBeforeCursor(text: string, cursorIndex: number): number {
  let count = 0;
  for (let i = 0; i < cursorIndex && i < text.length; i++) {
    if (/\d/.test(text[i])) count++;
  }
  return count;
}

/**
 * Given a freshly-formatted string and a target count of digits that
 * should precede the cursor, return the index in `formatted` to place the
 * cursor at. If `formatted` has fewer digits than `digitsBeforeCursor`
 * (e.g. the user deleted digits), clamps to the end of the string.
 */
export function cursorIndexForDigitCount(formatted: string, digitsBeforeCursor: number): number {
  if (digitsBeforeCursor <= 0) return 0;
  let count = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i])) {
      count++;
      if (count === digitsBeforeCursor) return i + 1;
    }
  }
  return formatted.length;
}
