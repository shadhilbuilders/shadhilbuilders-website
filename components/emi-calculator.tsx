"use client";

import { useMemo, useState } from "react";
import { calculateEmi } from "@/lib/emi";
import { formatIndianCurrency } from "@/lib/currency";
import {
  parsePriceInput,
  formatPriceInput,
  countDigitsBeforeCursor,
  cursorIndexForDigitCount,
} from "@/lib/price-input-format";
import { track } from "@/lib/analytics";

export type EmiCalculatorProps = {
  /** Displayed in the disclaimer / missing-pricing fallback message. */
  projectName: string;
  /** Rupees per sq. ft. Omit (along with `sizeRangeSqft`) to render the
   *  "pricing not yet available" fallback state. */
  pricePerSqft?: number;
  /** Min/max built-up area across all unit types, in sq. ft. Used to derive
   *  a default price when `floorPlanSizes` is empty. */
  sizeRangeSqft?: { min: number; max: number };
  /** Sizes (sq. ft.) of each floor plan actually offered. The default price
   *  uses the middle entry so the headline number always matches a real
   *  unit for sale, not an abstract range midpoint. */
  floorPlanSizes?: number[];
  /** Base URL the enquiry CTA links to. `""` for the same-page project
   *  embed (anchors to `#enquire` on the current page); a full project URL
   *  for a future standalone picker page. */
  enquireBase: string;
};

const DOWN_PAYMENT_MIN = 5;
const DOWN_PAYMENT_MAX = 90;
const DOWN_PAYMENT_DEFAULT = 20;
const DOWN_PAYMENT_STEP = 5;

const RATE_MIN = 6;
const RATE_MAX = 15;
// Open question in the design doc: no live rate feed / confirmed lender
// rate exists yet. Ship with a clearly-labeled placeholder rather than
// block or silently guess - see docs/designs/emi-calculator.md "Open
// Questions".
const RATE_DEFAULT = 9.0;
const RATE_STEP = 0.1;

const TENURE_MIN = 1;
const TENURE_MAX = 30;
const TENURE_DEFAULT = 20;
const TENURE_STEP = 1;

/** Default price: the middle floor plan's price, falling back to the
 *  range midpoint when there are no floor plans yet (pricing often lands
 *  before floor plans are finalized). */
function defaultPrice(
  pricePerSqft: number,
  sizeRangeSqft: { min: number; max: number },
  floorPlanSizes: number[]
): number {
  if (floorPlanSizes.length > 0) {
    const middleSize = floorPlanSizes[Math.floor(floorPlanSizes.length / 2)];
    return pricePerSqft * middleSize;
  }
  const midpointSize = (sizeRangeSqft.min + sizeRangeSqft.max) / 2;
  return pricePerSqft * midpointSize;
}

export function EmiCalculator({
  projectName,
  pricePerSqft,
  sizeRangeSqft,
  floorPlanSizes,
  enquireBase,
}: EmiCalculatorProps) {
  const hasPricing = pricePerSqft != null && sizeRangeSqft != null;

  const initialPrice = hasPricing
    ? defaultPrice(pricePerSqft, sizeRangeSqft, floorPlanSizes ?? [])
    : 0;

  const [price, setPrice] = useState(initialPrice);
  const [priceText, setPriceText] = useState(() => formatPriceInput(initialPrice));
  const [downPaymentPercent, setDownPaymentPercent] = useState(DOWN_PAYMENT_DEFAULT);
  const [ratePercent, setRatePercent] = useState(RATE_DEFAULT);
  const [tenureYears, setTenureYears] = useState(TENURE_DEFAULT);
  const [hasUsedCalculator, setHasUsedCalculator] = useState(false);

  const rawPrincipal = price * (1 - downPaymentPercent / 100);
  const principalClamped = rawPrincipal < 1;
  const principal = Math.max(1, rawPrincipal);

  const { monthlyEmi, totalInterest, totalPayment } = useMemo(
    () => calculateEmi({ principal, annualRatePercent: ratePercent, tenureYears }),
    [principal, ratePercent, tenureYears]
  );

  function trackUsageOnce() {
    if (!hasUsedCalculator) {
      setHasUsedCalculator(true);
      track("emi_calculator_used", { project: projectName });
    }
  }

  function handlePriceInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const digitsBeforeCursor = countDigitsBeforeCursor(input.value, input.selectionStart ?? input.value.length);
    const parsed = parsePriceInput(input.value);

    if (parsed === null) {
      // Empty/non-numeric input: don't render NaN, keep the last valid
      // price but let the (now-empty) text field reflect what the user
      // typed so they can keep editing.
      setPriceText(input.value);
      return;
    }

    setPrice(parsed);
    const formatted = formatPriceInput(parsed);
    setPriceText(formatted);
    trackUsageOnce();

    // Restore cursor position after the re-format (comma insertion/removal
    // otherwise jumps the cursor to the end on every keystroke).
    requestAnimationFrame(() => {
      const newCursor = cursorIndexForDigitCount(formatted, digitsBeforeCursor);
      input.setSelectionRange(newCursor, newCursor);
    });
  }

  function handlePriceBlur() {
    // If the field was left empty/invalid, snap back to the last valid price.
    if (parsePriceInput(priceText) === null) {
      setPriceText(formatPriceInput(price));
    }
  }

  if (!hasPricing) {
    return (
      <div className="rounded-lg border border-brand-primary/20 bg-raised p-6 dark:border-chrome-text/15">
        <p className="text-sm text-ink/80 dark:text-chrome-text/80">
          Pricing not yet available for {projectName} - contact us for an estimate.
        </p>
        <a
          href={`${enquireBase}#enquire`}
          className="mt-4 inline-flex items-center justify-center rounded-sm bg-brand-secondary px-4 py-2 text-sm font-semibold text-on-brand-secondary hover:bg-brand-secondary-dark"
        >
          Enquire now
        </a>
      </div>
    );
  }

  const ctaHref =
    `${enquireBase}?emi_price=${Math.round(price)}` +
    `&emi_down=${downPaymentPercent}` +
    `&emi_rate=${ratePercent}` +
    `&emi_tenure=${tenureYears}` +
    `#enquire`;

  return (
    <div className="rounded-lg border border-brand-primary/20 bg-raised p-6 dark:border-chrome-text/15">
      <div className="space-y-5">
        <div>
          <label htmlFor="emi-price" className="mb-1 block text-sm font-medium text-ink dark:text-chrome-text">
            Property price
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-ink/70 dark:text-chrome-text/70">
              ₹
            </span>
            <input
              id="emi-price"
              type="text"
              inputMode="numeric"
              value={priceText}
              onChange={handlePriceInputChange}
              onBlur={handlePriceBlur}
              className="w-full rounded-sm border border-brand-primary/30 bg-surface py-2 pl-7 pr-3 text-sm text-ink focus-visible:border-brand-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-primary dark:border-chrome-text/20 dark:focus-visible:border-brand-secondary dark:focus-visible:ring-brand-secondary"
            />
          </div>
          {principalClamped && (
            <p className="mt-1 text-xs text-ink/70 dark:text-chrome-text/70">
              Price is lower than the down payment - enter a higher price.
            </p>
          )}
        </div>

        <SliderField
          id="emi-down-payment"
          label="Down payment"
          value={downPaymentPercent}
          min={DOWN_PAYMENT_MIN}
          max={DOWN_PAYMENT_MAX}
          step={DOWN_PAYMENT_STEP}
          displayValue={`${downPaymentPercent}%`}
          onChange={(value) => {
            setDownPaymentPercent(value);
            trackUsageOnce();
          }}
        />

        <SliderField
          id="emi-rate"
          label="Interest rate"
          value={ratePercent}
          min={RATE_MIN}
          max={RATE_MAX}
          step={RATE_STEP}
          displayValue={`${ratePercent.toFixed(1)}%`}
          onChange={(value) => {
            setRatePercent(value);
            trackUsageOnce();
          }}
        />

        <SliderField
          id="emi-tenure"
          label="Loan tenure"
          value={tenureYears}
          min={TENURE_MIN}
          max={TENURE_MAX}
          step={TENURE_STEP}
          displayValue={`${tenureYears} yr${tenureYears === 1 ? "" : "s"}`}
          onChange={(value) => {
            setTenureYears(value);
            trackUsageOnce();
          }}
        />

        <div className="rounded-lg bg-brand-primary/5 p-4 text-center dark:bg-chrome-soft/30">
          <p className="text-xs uppercase tracking-wide text-ink/70 dark:text-chrome-text/70">
            Estimated EMI
          </p>
          <p
            data-testid="emi-monthly-figure"
            className="font-serif text-3xl font-semibold text-brand-primary dark:text-brand-secondary-light"
          >
            {formatIndianCurrency(monthlyEmi)}
            <span className="text-base font-normal text-ink/70 dark:text-chrome-text/70">/mo</span>
          </p>
          <p className="mt-2 text-xs text-ink/70 dark:text-chrome-text/70">
            Principal {formatIndianCurrency(principal, "thousand")} · Total interest{" "}
            {formatIndianCurrency(totalInterest, "thousand")} · Total payment{" "}
            {formatIndianCurrency(totalPayment, "thousand")}
          </p>
        </div>

        <a
          href={ctaHref}
          onClick={() => track("emi_calculator_cta_clicked", { project: projectName })}
          className="block w-full rounded-sm bg-brand-secondary px-4 py-2.5 text-center text-sm font-semibold text-on-brand-secondary hover:bg-brand-secondary-dark"
        >
          Enquire about this villa
        </a>

        <p className="text-xs text-ink/70 dark:text-chrome-text/70">
          Estimate only. Assumes full loan disbursement - under-construction purchases
          typically use staged disbursement with lower pre-EMI payments until
          possession. Final rate, eligibility, and disbursement schedule are set by
          your lender.
        </p>
      </div>
    </div>
  );
}

function SliderField({
  id,
  label,
  value,
  min,
  max,
  step,
  displayValue,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium text-ink dark:text-chrome-text">
          {label}
        </label>
        <span className="text-sm font-semibold text-ink dark:text-chrome-text">{displayValue}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="emi-slider w-full"
      />
    </div>
  );
}
