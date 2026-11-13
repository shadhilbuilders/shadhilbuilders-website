"use client";

import dynamic from "next/dynamic";
import { LazyMount } from "@/components/lazy-mount";

/**
 * Client-side islands for the project page.
 *
 * `dynamic(..., { ssr: false })` cannot be called from a Server Component, so
 * the two heaviest below-fold blocks live here: the EMI calculator and the full
 * lead form. Both pull their chunk only when LazyMount sees them coming, which
 * keeps react-hook-form, zod and framer-motion out of the first load of a page
 * whose first screen is a hero image.
 */

const EmiCalculator = dynamic(
  () => import("@/components/emi-calculator").then((m) => m.EmiCalculator),
  {
    ssr: false,
    loading: () => <div className="h-[30rem] animate-pulse rounded-lg bg-surface" aria-hidden="true" />,
  }
);

const LeadForm = dynamic(() => import("@/components/lead-form").then((m) => m.LeadForm), {
  ssr: false,
  loading: () => <div className="h-[30rem] animate-pulse rounded-lg bg-surface" aria-hidden="true" />,
});

export function LazyEmiCalculator(props: React.ComponentProps<typeof EmiCalculator>) {
  return (
    <LazyMount minHeight="30rem">
      <EmiCalculator {...props} />
    </LazyMount>
  );
}

export function LazyLeadForm(props: React.ComponentProps<typeof LeadForm>) {
  return (
    <LazyMount minHeight="30rem">
      <LeadForm {...props} />
    </LazyMount>
  );
}
