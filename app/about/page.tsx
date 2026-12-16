import type { Metadata } from "next";
import { Quote, Compass } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "About",
  description:
    "About Shadhil Builders & Constructions - a Tamil Nadu builder with nearly two decades of premium residential construction, founded by Mr. Vignesh Munusamy in 2007.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      {/* Page header */}
      <section className="px-4 pt-28 pb-10 sm:px-6 sm:pt-32 sm:pb-12 md:pt-36 md:pb-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-3 text-xs uppercase tracking-[0.25em] text-brand-primary dark:text-brand-secondary">About Us</p>
          <h1 className="font-serif text-4xl font-normal leading-tight text-ink md:text-5xl">
            {site.name}
          </h1>
        </div>
      </section>

      {/* About Our Project - narrative */}
      <section className="bg-raised px-4 py-12 sm:px-6 sm:py-16 md:py-20">
        <div className="mx-auto grid max-w-5xl gap-6 sm:gap-8 md:grid-cols-[1fr,2fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-brand-primary dark:text-brand-secondary">Featured Project</p>
            <h2 className="mt-2 font-serif text-3xl font-normal leading-tight text-ink md:text-4xl">
              Shadhil Metro Heights
            </h2>
          </div>
          <div className="space-y-5 text-lg leading-relaxed text-ink/80">
            <p>
              It is a premium gated villa community thoughtfully designed for families seeking a
              luxurious, secure, and peaceful lifestyle. Every villa is crafted with modern
              architecture, spacious interiors, and high-quality construction to deliver
              exceptional comfort and long-term value.
            </p>
            <p>
              The project features <strong className="font-semibold text-ink">130 premium 3 to 5 BHK</strong>{" "}
              independent luxury villas, ensuring complete privacy and a true independent living
              experience.
            </p>
            <p>
              Every home includes exclusive luxury features such as a{" "}
              <strong className="font-semibold text-ink">Private Home Theatre</strong> and{" "}
              <strong className="font-semibold text-ink">Private Gym</strong>.
            </p>
          </div>
        </div>
      </section>

      {/* Our Journey - founder story */}
      <section className="px-4 py-12 sm:px-6 sm:py-16 md:py-20">
        <div className="mx-auto grid max-w-5xl gap-6 sm:gap-8 md:grid-cols-[1fr,2fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-brand-primary dark:text-brand-secondary">Our Journey</p>
            <h2 className="mt-2 font-serif text-3xl font-normal leading-tight text-ink md:text-4xl">
              Since 2007.
            </h2>
            <p className="mt-2 font-mono text-sm text-ink/70">VM Builders → Shadhil Builders</p>
          </div>
          <div className="space-y-5 text-lg leading-relaxed text-ink/80">
            <p>
              Began in 2007 when our founder, <strong className="font-semibold text-ink">Mr. Vignesh Munusamy</strong>,
              established the company under the name <em>VM Builders</em>. Through dedication,
              transparency, and superior construction standards, the company earned the trust of
              hundreds of satisfied homeowners across Chennai and its surrounding regions.
            </p>
            <p>
              In 2024, the company was rebranded as <strong className="font-semibold text-ink">SHADHIL BUILDERS &amp; CONSTRUCTIONS</strong>,
              reflecting a new vision while continuing the same commitment to excellence.
            </p>
          </div>
        </div>
      </section>

      {/* Company values */}
      <section className="bg-raised px-4 py-12 sm:px-6 sm:py-16 md:py-20">
        <div className="mx-auto max-w-5xl text-center">
          <p className="mb-3 text-xs uppercase tracking-[0.25em] text-brand-primary dark:text-brand-secondary">What We Stand For</p>
          <h2 className="mb-10 font-serif text-3xl font-normal leading-tight text-ink md:text-4xl">
            Our Values
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-5">
            {[
              { label: "Trust", desc: "Transparent processes and clear title documents." },
              { label: "Quality", desc: "ISI-certified materials and superior construction." },
              { label: "Vision", desc: "Communities designed for long-term value." },
              { label: "Commitment", desc: "On-time delivery and dependable service." },
              { label: "Excellence", desc: "Premium finishes in every home we build." },
            ].map((v) => (
              <div key={v.label} className="flex flex-col items-center gap-2 text-center">
                <span className="inline-flex size-10 items-center justify-center rounded-full border border-brand-primary/30 bg-surface text-brand-primary dark:border-brand-secondary/40 dark:bg-chrome-soft dark:text-brand-secondary-light">
                  <span className="font-mono text-sm font-semibold">{v.label.charAt(0)}</span>
                </span>
                <p className="text-sm font-semibold text-ink">{v.label}</p>
                <p className="text-xs leading-relaxed text-ink/70">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Us - company description */}
      <section className="bg-brand-primary-dark px-4 py-12 sm:px-6 sm:py-16 text-chrome-text md:py-20">
        <div className="mx-auto grid max-w-5xl gap-6 sm:gap-8 md:grid-cols-[1fr,2fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-brand-secondary">The Company</p>
            <h2 className="mt-2 font-serif text-3xl font-normal leading-tight md:text-4xl">
              Building for Tamil Nadu.
            </h2>
          </div>
          <div className="space-y-5 text-lg leading-relaxed text-chrome-text/85">
            <p>
              <strong className="font-semibold text-chrome-text">SHADHIL BUILDERS &amp; CONSTRUCTIONS</strong> is
              one of Tamil Nadu&apos;s leading construction companies, committed to delivering premium
              residential projects with exceptional quality, innovative design, and customer
              satisfaction.
            </p>
            <p>
              With a strong foundation built over nearly two decades, we have successfully developed
              homes and luxury villas that combine modern living with lasting value.
            </p>
          </div>
        </div>

        <blockquote className="mx-auto mt-12 max-w-3xl text-center">
          <Quote className="mx-auto mb-4 h-6 w-6 text-brand-secondary" />
          <p className="font-serif text-xl leading-relaxed text-chrome-text/90 md:text-2xl">
            &ldquo;We don&apos;t just build houses, we build spaces where life happens and memories
            are made.&rdquo;
          </p>
        </blockquote>
      </section>
    </>
  );
}