import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Disclaimer",
  description: "Disclaimer for Shadhil Builders & Constructions.",
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <section className="px-4 pt-28 pb-16 sm:px-6 sm:pt-32 sm:pb-24 md:pb-32">
      <div className="mx-auto max-w-3xl space-y-4 text-sm text-ink/85 sm:space-y-6 sm:text-base">
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">Disclaimer</h1>
        <p>
          The information on this website, including project details, pricing, specifications, approvals, floor plans,
          images, and availability, is indicative only and may change without notice. Final information must be
          confirmed directly with {site.name}.
        </p>
        <p>
          Conceptual renders, illustrations, and AI-generated visuals are provided for representational purposes only
          and do not depict actual or completed property. They do not constitute a promise of a particular view,
          finish, layout, or specification.
        </p>
        <p>
          RERA registration details are provided where applicable and must be verified against the official RERA
          register. {site.name} is not responsible for any reliance placed on information that has since changed.
        </p>
        <p>
          For the most current and accurate information, contact us at {site.email} or call {site.phones[0]}.
        </p>
      </div>
    </section>
  );
}
