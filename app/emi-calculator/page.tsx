import { Suspense } from "react";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { getPricedProjects } from "@/lib/projects";
import { EmiCalculatorStandalone } from "@/components/emi-calculator-standalone";

export const metadata: Metadata = buildMetadata({
  title: "EMI Calculator",
  description:
    "Estimate monthly EMI for Shadhil Builders villas. Adjust down payment, interest rate, and tenure, then enquire about a villa that fits your budget.",
  path: "/emi-calculator",
});

function CalculatorFallback() {
  return (
    <div
      className="rounded-lg border border-brand-primary/20 bg-raised p-6 dark:border-chrome-text/15"
      aria-busy="true"
      aria-label="Loading EMI calculator"
    >
      <div className="space-y-4">
        <div className="h-10 animate-pulse rounded-sm bg-brand-primary/10 dark:bg-chrome-soft/40" />
        <div className="h-24 animate-pulse rounded-lg bg-brand-primary/10 dark:bg-chrome-soft/40" />
        <div className="h-10 animate-pulse rounded-sm bg-brand-primary/10 dark:bg-chrome-soft/40" />
      </div>
    </div>
  );
}

export default function EmiCalculatorPage() {
  const options = getPricedProjects();

  return (
    <section className="px-4 pt-28 pb-16 sm:px-6 sm:pt-32 sm:pb-24 md:pt-36 md:pb-32">
      <div className="mx-auto max-w-xl">
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm uppercase tracking-[0.2em] text-brand-primary dark:text-brand-secondary">
            Affordability
          </p>
          <h1 className="font-serif text-4xl font-semibold text-ink md:text-5xl">EMI Calculator</h1>
          <p className="mx-auto mt-4 max-w-lg text-ink/70">
            See an estimated monthly EMI for a Shadhil villa, then enquire with the same numbers
            your sales team will see.
          </p>
        </div>
        {/* useSearchParams() must sit inside Suspense so the static page shell
            can still prerender. Source: Next.js useSearchParams docs,
            https://nextjs.org/docs/app/api-reference/functions/use-search-params */}
        <Suspense fallback={<CalculatorFallback />}>
          <EmiCalculatorStandalone options={options} />
        </Suspense>
      </div>
    </section>
  );
}
