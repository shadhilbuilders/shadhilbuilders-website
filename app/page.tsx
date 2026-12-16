import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { MapPin, Phone, MessageCircle, ArrowRight, Check } from "lucide-react";
import { projects, getProject } from "@/lib/projects";
import { site, whatsappUrl } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";
import { ProjectCard } from "@/components/project-card";
import { buttonVariants } from "@/components/ui/button";
import { CallPhoneDialog } from "@/components/call-phone-dialog";
import { EnquiryDialog, EnquiryOpenButton } from "@/components/enquiry-dialog";
import { HeroSlider } from "@/components/hero-slider";

const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const FacebookIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const featured = getProject("shadhil-metro-heights");

// The homepage previously inherited the layout title and carried no canonical
// of its own, so the one URL that matters most had no self-referencing
// canonical and no page-specific description in the graph.
export const metadata: Metadata = buildMetadata({
  // No brand suffix is appended here: the root layout's title template only
  // applies to child segments, and app/page.tsx sits in the root segment.
  title: "3 to 5 BHK Luxury Villas in Mudichur, Tambaram | Shadhil Builders",
  description:
    "130 CMDA approved 3 to 5 BHK villas in Mudichur, Tambaram, Chennai. 1407 to 3804 sq. ft., from ₹6,499/sq. ft. No wall sharing, 100% Vasthu compliant.",
  path: "/",
});

const heroSlides = [
  { src: "/brochure-source/Hero_light.JPG", alt: "Shadhil Metro Heights villa streetscape in Mudichur Tambaram Chennai" },
  { src: "/brochure-source/Slide6.JPG", alt: "Luxury villa exterior at Shadhil Metro Heights Tambaram" },
  { src: "/brochure-source/Slide10.JPG", alt: "Premium bedroom interior in 3 to 5 BHK villa Shadhil Metro Heights" },
  { src: "/brochure-source/Slide19.JPG", alt: "Spacious living room in Shadhil Metro Heights luxury villa Chennai" },
  { src: "/brochure-source/Slide34.JPG", alt: "Clubhouse and amenities at Shadhil Metro Heights gated community Tambaram" },
  { src: "/brochure-source/Slide41.JPG", alt: "Community amenities and landscaped gardens at Shadhil Metro Heights Chennai" },
  { src: "/brochure-source/Slide8.JPG", alt: "Shadhil Metro Heights villa streetscape in Mudichur Tambaram Chennai" },
];

export default function HomePage() {
  return (
    <>
      {/* Hero - editorial left-aligned, slider, project name + price as anchors */}
      <section className="relative flex min-h-[80svh] items-center overflow-hidden bg-brand-primary text-chrome-text">
        <div className="absolute inset-0">
          <HeroSlider slides={heroSlides} overlay={40} />
        </div>
        {/* Left-side scrim: dark on the left for text legibility,
            transparent on the right so the villa image is fully visible.
            On mobile the scrim covers full width (no image visible behind text).
            Scrim starts below the header so the logo's green is not washed out by navy.
            Measured on the built page, all seven slides, text hidden and the
            composited background sampled in each text rect: at /80 to /20 the
            H1 band averaged 2.78:1 (bright render pixels sat at 1.1:1), under
            the 3:1 large-text floor. The root cause was the slider, not the
            gradient: its active slide is z-10 and the slider root created no
            stacking context, so the image painted over every scrim. With
            `isolate` on the slider and these two layers the H1 now measures
            9.2-14.4:1 mean, worst pixel 4.4:1, and the eyebrow clears 4.5:1 on
            the brightest slide. */}
        <div
          className="pointer-events-none absolute bottom-0 left-0 right-0 top-20 bg-brand-primary/30 sm:top-28"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-0 left-0 top-20 w-full bg-gradient-to-r from-brand-primary/88 via-brand-primary/62 to-brand-primary/15 sm:top-28 sm:w-4/5 sm:via-brand-primary/60 sm:to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-24 md:py-32">
          <div className="max-w-2xl">
            <p className="mb-4 text-[10px] uppercase tracking-[0.2em] text-brand-secondary-light sm:mb-5 sm:text-xs md:text-sm">
              Shadhil Metro Heights · Mudichur, Tambaram
            </p>
            {/* The h1 has to say what the page is about. "Say goodbye to flat
                culture" is a strong campaign line and it stays, one line down,
                but an h1 that names neither the product nor the place is the
                single cheapest on-page SEO miss on a landing page. */}
            <h1 className="mb-3 font-serif text-4xl font-semibold leading-[1.05] tracking-tight text-chrome-text sm:mb-4 sm:text-5xl md:text-6xl lg:text-7xl xl:text-[5.5rem]">
              3 to 5 BHK luxury villas in Mudichur, Tambaram
            </h1>
            <p className="mb-6 font-serif text-2xl font-medium leading-tight text-chrome-text/90 sm:mb-7 sm:text-3xl md:text-4xl">
              Say goodbye to flat culture.
            </p>
            <p className="mb-6 max-w-xl text-base leading-relaxed text-chrome-text/85 sm:mb-8 sm:text-lg md:text-xl">
              130 premium 3 to 5 BHK villas in a private gated community.
              CMDA approved.
            </p>
            <p className="mb-8 text-sm font-medium text-chrome-text/90 sm:mb-10 sm:text-base">
              Live the life you deserve.
            </p>

            {/* Price as a data line - not prose, not a chip */}
            <div className="mb-8 flex flex-wrap items-baseline gap-x-4 gap-y-2 border-y border-chrome-text/40 py-4 sm:mb-10 sm:gap-x-6 sm:py-5">
              <span className="font-mono text-2xl font-medium tracking-tight text-chrome-text sm:text-3xl md:text-4xl">
                ₹6,499<span className="text-sm text-chrome-text/60 sm:text-base">/sq. ft.</span>
              </span>
              <span className="font-mono text-sm text-chrome-text/75 sm:text-base">
                3 to 5 BHK · 1407–3804 sq. ft.
              </span>
            </div>

            {/* Two CTAs only - Call is the highest-frequency action */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <CallPhoneDialog
                label="Call Now"
                size="lg"
                variant="default"
                icon={<Phone className="h-5 w-5" />}
                className="h-14 px-8 text-base"
                ariaLabel="Call Now - choose a number"
              />
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full sm:w-auto h-14 items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-chrome-text/60 bg-transparent px-8 text-base font-medium text-chrome-text transition-colors hover:bg-chrome-text hover:text-brand-primary"
              >
                <MessageCircle className="h-5 w-5" /> WhatsApp
              </a>
            </div>
            <p className="mt-4 text-sm text-chrome-text/70">
              or <EnquiryOpenButton /> - we&apos;ll call you back within the hour.
            </p>
          </div>
        </div>
      </section>

      {/* Trust strip - editorial, price is the heaviest data line */}
      <section className="border-b border-brand-primary/15 bg-raised px-4 py-10 sm:px-6 sm:py-12 md:py-16 dark:border-b-chrome-text/15">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-6 sm:gap-y-0 md:grid-cols-5 md:items-center">
          <div className="col-span-2 mb-2 border-b border-brand-primary/10 pb-4 sm:col-span-2 sm:mb-0 sm:border-b-0 sm:pb-0 md:col-span-1 md:border-r md:border-brand-primary/15 md:pr-8 dark:border-b-chrome-text/10 dark:md:border-r-chrome-text/15">
            <p className="text-xs uppercase tracking-[0.2em] text-ink/70">Launching</p>
            <p className="mt-1 font-serif text-2xl text-ink">Shadhil Metro Heights</p>
            <p className="mt-1 flex items-center gap-1 text-sm text-ink/70">
              <MapPin className="h-3.5 w-3.5" /> Mudichur, Tambaram
            </p>
          </div>

          <DataPoint label="Launch Price" emphasis>
            <span className="font-mono text-3xl font-medium text-ink md:text-4xl">₹6,499</span>
            <span className="ml-1 text-sm text-ink/70">/sq. ft.</span>
          </DataPoint>
          <DataPoint label="Configuration">
            <span className="font-mono text-2xl text-ink md:text-3xl">3 to 5 BHK</span>
          </DataPoint>
          <DataPoint label="Villa Size">
            <span className="font-mono text-2xl text-ink md:text-3xl">1407–3804</span>
            <span className="ml-1 text-sm text-ink/70">sq. ft.</span>
          </DataPoint>
          <DataPoint label="Total Villas">
            <span className="font-mono text-2xl text-ink md:text-3xl">130</span>
          </DataPoint>
        </div>

        {/* Builder track-record line - one row, the only place the 18 yrs / 200+ live */}
        <div className="mx-auto mt-6 flex max-w-7xl flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-brand-primary/10 pt-4 text-sm text-ink/70 sm:mt-8 sm:gap-x-6 sm:pt-6 dark:border-t-chrome-text/10">
          <span className="font-mono text-ink">18 years</span>
          <span>of building premium homes across Tamil Nadu.</span>
          <span className="font-mono text-ink">200+ projects</span>
          <span>delivered.</span>
        </div>
      </section>

      {/* Video showcase - brochure walkthrough */}
      <section className="bg-brand-primary px-4 py-12 sm:px-6 sm:py-16 md:py-24">
        <div className="mx-auto max-w-5xl text-center">
          <p className="mb-2 text-xs uppercase tracking-[0.25em] text-brand-secondary">Video Tour</p>
          <h2 className="mb-4 font-serif text-4xl font-normal leading-tight text-chrome-text md:text-5xl">
            See Shadhil Metro Heights in motion
          </h2>
          <p className="mb-10 text-lg text-chrome-text/80">
            A quick walkthrough of the community, villas, and amenities.
          </p>
          <div className="overflow-hidden rounded-lg bg-chrome-soft shadow-2xl">
            {/* A poster has to be a plain URL, so next/image cannot touch it.
                Pointing it at the 690 KB brochure JPG made every visitor
                download the whole hero photo again for a thumbnail. */}
            <video
              src="/videos/intro.mp4"
              controls
              preload="none"
              playsInline
              poster="/videos/intro-poster.jpg"
              aria-label="Shadhil Metro Heights project walkthrough video"
              className="w-full"
            >
              <track kind="captions" srcLang="en" label="English captions" />
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      </section>

      {/* Featured project */}
      <section className="px-4 py-12 sm:px-6 sm:py-16 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 md:mb-12">
            <p className="mb-2 text-xs uppercase tracking-[0.2em] text-brand-primary dark:text-brand-secondary">Featured Project</p>
            <h2 className="mb-4 font-serif text-4xl font-normal leading-tight text-ink md:text-5xl">
              Shadhil Metro Heights
            </h2>
            <p className="text-lg leading-relaxed text-ink/75">
              A premium gated community of independent villas - no wall sharing,
              100% Vasthu-compliant, with a private gym, private theatre, and
              a resort-style clubhouse.
            </p>
          </div>

          <div className="grid items-start gap-8 sm:gap-12 md:grid-cols-2">
            {featured?.heroImage && (
              <div className="relative overflow-hidden rounded-md bg-surface aspect-[4/3]">
                <Image
                  src={featured.heroImage}
                  alt={`${featured.name} - ${featured.location}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <div>
              <p className="mb-6 flex items-center gap-2 text-sm font-medium uppercase tracking-wide text-ink/70">
                <MapPin className="h-4 w-4 text-brand-primary dark:text-brand-secondary" /> {featured?.location}
              </p>
              <p className="mb-8 text-lg leading-relaxed text-ink/80">{featured?.description}</p>
              <ul className="mb-10 space-y-3">
                {featured?.highlights.slice(0, 4).map((h) => (
                  <li key={h.title} className="flex items-start gap-3 text-ink/85">
                    <Check className="mt-0.5 h-5 w-5 shrink-0 text-brand-secondary" />
                    <span>{h.title}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/projects/shadhil-metro-heights"
                className={buttonVariants({ size: "lg", variant: "outline" })}
              >
                View Project Details <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Projects grid */}
      <section className="bg-raised px-4 py-12 sm:px-6 sm:py-16 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 sm:mb-12 flex items-end justify-between gap-6">
            <div>
              <p className="mb-2 text-xs uppercase tracking-[0.2em] text-brand-primary dark:text-brand-secondary">Current Developments</p>
              <h2 className="font-serif text-4xl font-normal text-ink md:text-5xl">Our Projects</h2>
            </div>
          </div>
          <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Lead CTA - single bar, two CTAs only */}
      <section className="bg-brand-primary px-4 py-12 text-chrome-text sm:px-6 sm:py-16 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-3 text-xs uppercase tracking-[0.25em] text-brand-secondary">Visit Us</p>
          <h2 className="mb-5 font-serif text-4xl font-normal leading-tight md:text-5xl">
            Plan your next home with Shadhil.
          </h2>
          <p className="mb-10 text-lg text-chrome-text/80">
            Walk the site, see the villas, talk to the team.
          </p>
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <CallPhoneDialog
              label="Call Now"
              size="lg"
              variant="default"
              icon={<Phone className="h-5 w-5" />}
              className="h-14 px-8 text-base"
              ariaLabel="Call Now - choose a number"
            />
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-14 items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-chrome-text/60 bg-transparent px-8 text-base font-medium text-chrome-text transition-colors hover:bg-chrome-text hover:text-brand-primary"
            >
              <MessageCircle className="h-5 w-5" /> WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Marketing - Instagram + Facebook QR codes */}
      <section className="bg-raised px-4 py-12 sm:px-6 sm:py-16 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 sm:mb-12 text-center">
            <p className="mb-2 text-xs uppercase tracking-[0.25em] text-brand-primary dark:text-brand-secondary">Stay Connected</p>
            <h2 className="font-serif text-4xl font-normal text-ink md:text-5xl">
              Follow Shadhil on Social
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-ink/70">
              Scan to follow construction updates, walkthroughs, and the story behind the build.
            </p>
          </div>

          <div className={`mx-auto grid max-w-2xl gap-8 ${site.social.facebookQrSrc ? "sm:grid-cols-2" : ""}`}>
            <a
              href={site.social.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col items-center gap-4 text-center"
            >
              <div className="relative h-48 w-48 overflow-hidden rounded-lg bg-white p-2 ring-1 ring-black/10 dark:ring-white/15">
                <Image
                  src={site.social.instagramQrSrc}
                  alt=""
                  fill
                  sizes="192px"
                  className="object-contain"
                />
              </div>
              <div className="flex items-center gap-2 text-base font-medium text-ink">
                <InstagramIcon className="h-5 w-5 text-brand-primary dark:text-brand-secondary" aria-hidden="true" />
                <span>Instagram</span>
              </div>
              <p className="text-xs text-ink/70">@shadhilbuilders</p>
            </a>

            {site.social.facebookQrSrc && (
              <a
                href={site.social.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col items-center gap-4 text-center"
              >
                <div className="relative h-48 w-48 overflow-hidden rounded-lg bg-white p-2 ring-1 ring-black/10 dark:ring-white/15">
                  <Image
                    src={site.social.facebookQrSrc}
                    alt=""
                    fill
                    sizes="192px"
                    className="object-contain"
                  />
                </div>
                <div className="flex items-center gap-2 text-base font-medium text-ink">
                  <FacebookIcon className="h-5 w-5 text-brand-primary dark:text-brand-secondary" aria-hidden="true" />
                  <span>Facebook</span>
                </div>
                <p className="text-xs text-ink/70">Shadhil Builders</p>
              </a>
            )}
          </div>
        </div>
      </section>

      <EnquiryDialog projectSlug={featured?.slug} />
    </>
  );
}

function DataPoint({
  label,
  children,
  emphasis,
}: {
  label: string;
  children: React.ReactNode;
  emphasis?: boolean;
}) {
  return (
    <div className={`flex flex-col gap-1 ${emphasis ? "md:pl-8" : "md:border-l md:border-brand-primary/15 md:pl-8 dark:md:border-l-chrome-text/15"}`}>
      <span className="text-xs uppercase tracking-[0.15em] text-ink/70">{label}</span>
      <span className="flex items-baseline">{children}</span>
    </div>
  );
}