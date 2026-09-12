// Indian currency formatting - lakh/crore notation for large amounts,
// plain comma-grouped rupees (via the native `Intl`-backed
// `toLocaleString("en-IN")`) for anything under 1 lakh. Matches the style
// already used in prose across this site (e.g. "₹91L–₹2.47Cr").

const ONE_LAKH = 100_000;
const ONE_CRORE = 100 * ONE_LAKH;

/**
 * Round `amount` to the nearest rupee (precision "rupee", default) or
 * nearest thousand rupees (precision "thousand"). Never returns paise.
 */
export function roundIndianCurrency(
  amount: number,
  precision: "rupee" | "thousand" = "rupee"
): number {
  const step = precision === "thousand" ? 1000 : 1;
  return Math.round(amount / step) * step;
}

/**
 * Format `amount` (in rupees) as an Indian-style currency string:
 * - >= ₹1 crore  -> "₹X.XXCr"
 * - >= ₹1 lakh   -> "₹X.XXL"
 * - otherwise    -> "₹X,XX,XXX" (native Indian digit grouping via Intl)
 *
 * @param precision - round to the nearest rupee (default) or nearest
 *   thousand before formatting. Never renders paise either way.
 */
export function formatIndianCurrency(
  amount: number,
  precision: "rupee" | "thousand" = "rupee"
): string {
  const sign = amount < 0 ? "-" : "";
  const rounded = roundIndianCurrency(Math.abs(amount), precision);

  if (rounded >= ONE_CRORE) {
    return `${sign}₹${(rounded / ONE_CRORE).toFixed(2)}Cr`;
  }
  if (rounded >= ONE_LAKH) {
    return `${sign}₹${(rounded / ONE_LAKH).toFixed(2)}L`;
  }
  return `${sign}₹${rounded.toLocaleString("en-IN")}`;
}
