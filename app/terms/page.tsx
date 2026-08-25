import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Terms & Conditions",
  description: "Terms and conditions for using the Shadhil Builders & Constructions website.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <section className="px-4 pt-28 pb-16 sm:px-6 sm:pt-32 sm:pb-24 md:pb-32">
      <div className="mx-auto max-w-3xl space-y-4 text-sm text-ink/85 sm:space-y-6 sm:text-base">
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">Terms &amp; Conditions</h1>
        <p className="text-sm text-ink/60">Last updated: August 24, 2026</p>
        <p>
          By using this website, you agree to these terms. The content on this site is provided for general
          information about {site.name} and its projects.
        </p>
        <h2 className="font-serif text-2xl text-ink">No offer or contract</h2>
        <p>
          Nothing on this website constitutes an offer, contract, or legally binding representation. All project
          details are indicative and subject to confirmation.
        </p>
        <h2 className="font-serif text-2xl text-ink">Changes</h2>
        <p>
          Prices, availability, specifications, and images may change without notice. Final terms are confirmed only
          through a signed agreement with the builder.
        </p>
      </div>
    </section>
  );
}
