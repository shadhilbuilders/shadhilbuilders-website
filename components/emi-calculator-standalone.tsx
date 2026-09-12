"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { EmiCalculator } from "@/components/emi-calculator";
import { pickPricedProject, type PricedProject } from "@/lib/projects";

export function EmiCalculatorStandalone({ options }: { options: PricedProject[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const selected = pickPricedProject(options, searchParams.get("project"));

  if (!selected) {
    return (
      <p className="text-center text-sm text-ink/70">
        Pricing is not yet available for any project.{" "}
        <a href="/contact" className="font-semibold text-brand-primary underline-offset-2 hover:underline dark:text-brand-secondary">
          Contact us
        </a>{" "}
        for an estimate.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="emi-project" className="mb-1 block text-sm font-medium text-ink dark:text-chrome-text">
          Project
        </label>
        <select
          id="emi-project"
          value={selected.slug}
          onChange={(e) => {
            const slug = e.target.value;
            // Only ever interpolating a slug from our own priced-project list.
            router.replace(`/emi-calculator?project=${encodeURIComponent(slug)}`, { scroll: false });
          }}
          className="w-full rounded-sm border border-brand-primary/30 bg-surface px-3 py-2 text-sm text-ink focus-visible:border-brand-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-primary dark:border-chrome-text/20 dark:focus-visible:border-brand-secondary dark:focus-visible:ring-brand-secondary"
        >
          {options.map((project) => (
            <option key={project.slug} value={project.slug}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      <EmiCalculator
        key={selected.slug}
        projectName={selected.name}
        pricePerSqft={selected.pricePerSqft}
        sizeRangeSqft={selected.sizeRangeSqft}
        floorPlanSizes={selected.floorPlanSizes}
        enquireBase={`/projects/${selected.slug}`}
      />
    </div>
  );
}
