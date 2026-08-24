import type { Metadata } from "next";
import {
  HeartHandshake,
  BadgeCheck,
  Eye,
  Award,
  Gem,
  Quote,
} from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

const values = [
  { label: "Trust", icon: HeartHandshake },
  { label: "Quality", icon: BadgeCheck },
  { label: "Vision", icon: Eye },
  { label: "Commitment", icon: Award },
  { label: "Excellence", icon: Gem },
];

export const metadata: Metadata = buildMetadata({
  title: "About",
  description: "About Shadhil Builders & Constructions — a Tamil Nadu builder with 18+ years of premium residential construction.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <section className="px-6 pt-24 pb-16 md:pt-28 md:pb-24">
      <div className="mx-auto max-w-4xl">
        <div className="mb-12 text-center">
          <p className="mb-3 text-sm uppercase tracking-[0.2em] text-brand-gold">About Us</p>
          <h1 className="text-4xl font-serif font-semibold text-ink md:text-5xl">{site.name}</h1>
        </div>

        <div className="space-y-6 text-lg leading-relaxed text-ink/85">
          <p>
            We are a Tamil Nadu based builder with over {site.experienceYears} years of experience in creating premium
            residential spaces. Since {site.foundedYear}, we have successfully completed {site.projectsCount} projects
            across the state, from boutique apartments to luxury villas.
          </p>
          <p>
            Every home we build is planned with care, designed for comfort and delivered on time with transparent
            processes. Our focus is simple: to create homes that feel good to live in today, while growing in value and
            pride for you and your family for years to come.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
          {values.map((v) => (
            <div
              key={v.label}
              className="flex flex-col items-center gap-3 rounded-lg border border-brand-gold/40 bg-surface p-6 text-center"
            >
              <span className="inline-flex size-11 items-center justify-center rounded-full border border-brand-gold/30 bg-chrome text-brand-gold">
                <v.icon className="h-5 w-5" />
              </span>
              <p className="font-serif text-lg text-ink">{v.label}</p>
            </div>
          ))}
        </div>

        <blockquote className="mt-12 rounded-lg bg-chrome p-8 text-center">
          <Quote className="mx-auto mb-4 h-6 w-6 text-brand-gold" />
          <p className="font-serif text-xl text-chrome-text/90">
            &ldquo;We don&apos;t just build houses, we build spaces where life happens and memories are made.&rdquo;
          </p>
        </blockquote>
      </div>
    </section>
  );
}
