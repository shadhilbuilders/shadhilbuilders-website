// Pure EMI (Equated Monthly Installment) calculation.
// No rounding/formatting here - that's `lib/currency.ts`'s job. This module
// only does the math, so it stays trivially testable and reusable (e.g. if
// a future page wants totalInterest without re-deriving it from a formatted
// string).

export type EmiInput = {
  /** Loan principal in rupees. Must be > 0. */
  principal: number;
  /** Annual interest rate as a percentage, e.g. 9 for 9%. Must be >= 0. */
  annualRatePercent: number;
  /** Loan tenure in years. Must be >= 1. */
  tenureYears: number;
};

export type EmiResult = {
  /** Monthly installment, in rupees. */
  monthlyEmi: number;
  /** Total interest paid over the full tenure, in rupees. */
  totalInterest: number;
  /** Total amount paid over the full tenure (principal + interest), in rupees. */
  totalPayment: number;
};

/**
 * Calculate EMI using the standard formula:
 *   EMI = P * r * (1+r)^n / ((1+r)^n - 1)
 * where r = monthly interest rate, n = number of monthly installments.
 *
 * At r = 0 the standard formula divides by zero ((1+0)^n - 1 = 0) - handled
 * as a special case (EMI = P / n, plain equal principal installments, zero
 * interest).
 *
 * @throws {Error} if `tenureYears < 1` or `principal <= 0` or
 *   `annualRatePercent < 0` - these indicate a programming error by the
 *   caller, not a user-input state reachable through the UI (sliders are
 *   bounded to valid ranges).
 */
export function calculateEmi({
  principal,
  annualRatePercent,
  tenureYears,
}: EmiInput): EmiResult {
  if (tenureYears < 1) {
    throw new Error("tenureYears must be >= 1");
  }
  if (principal <= 0) {
    throw new Error("principal must be > 0");
  }
  if (annualRatePercent < 0) {
    throw new Error("annualRatePercent must be >= 0");
  }

  const months = tenureYears * 12;

  if (annualRatePercent === 0) {
    const monthlyEmi = principal / months;
    return {
      monthlyEmi,
      totalInterest: 0,
      totalPayment: principal,
    };
  }

  const monthlyRate = annualRatePercent / 12 / 100;
  const factor = Math.pow(1 + monthlyRate, months);
  const monthlyEmi = (principal * monthlyRate * factor) / (factor - 1);
  const totalPayment = monthlyEmi * months;
  const totalInterest = totalPayment - principal;

  return { monthlyEmi, totalInterest, totalPayment };
}
