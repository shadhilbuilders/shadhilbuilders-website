import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { FeedbackForm } from "@/components/feedback-form";

export const metadata: Metadata = buildMetadata({
  title: "Feedback",
  description:
    "Share your experience with Shadhil Builders & Constructions - rate your site visit and tell us how we did.",
  path: "/feedback",
});

export default function FeedbackPage() {
  return (
    <section className="px-4 pt-28 pb-16 sm:px-6 sm:pt-32 sm:pb-24 md:pt-36 md:pb-32">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <p className="mb-3 text-sm uppercase tracking-[0.2em] text-brand-primary dark:text-brand-secondary">
            Feedback
          </p>
          <h1 className="text-4xl font-serif font-semibold text-ink md:text-5xl">
            Share Your Experience
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-ink/70">
            Visited Shadhil Metro Heights or spoken with our team? Tell us how we did - it takes
            under a minute.
          </p>
        </div>
        <FeedbackForm />
      </div>
    </section>
  );
}
