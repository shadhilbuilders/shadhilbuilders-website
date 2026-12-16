import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, ArrowRight, Plane, TrainFront, BusFront, CarFront } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { buttonVariants } from "@/components/ui/button";
import { CallPhoneDialog } from "@/components/call-phone-dialog";
import { Phone, MessageCircle } from "lucide-react";
import { whatsappUrl } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Villas in Tambaram - Premium Living near Chennai",
  description:
    "Explore premium 3 to 5 BHK villas in Tambaram, Chennai. Shadhil Metro Heights offers gated community living with excellent connectivity to airport, railway, and SIPCOT. CMDA approved.",
  path: "/area-guide/villas-in-tambaram",
});

const connectivity = [
  { icon: Plane, label: "Chennai Airport", distance: "18 km" },
  { icon: TrainFront, label: "Tambaram Railway Station", distance: "6 km" },
  { icon: BusFront, label: "Kilambakkam Bus Terminus", distance: "8 km" },
  { icon: CarFront, label: "OMR / SIPCOT IT Corridor", distance: "25 km" },
];

const nearbyAreas = [
  "Mudichur", "Perungalathur", "Selaiyur", "Camp Road", "Vandalur",
  "Kilambakkam", "Urapakkam", "Guduvanchery", "Ponneri", "Oragadam",
];

export default function VillasInTambaramGuide() {
  return (
    <>
      {/* BreadcrumbList JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: site.url },
              { "@type": "ListItem", position: 2, name: "Area Guide", item: `${site.url}/area-guide` },
              { "@type": "ListItem", position: 3, name: "Villas in Tambaram", item: `${site.url}/area-guide/villas-in-tambaram` },
            ],
          }),
        }}
      />

      <section className="px-4 pt-28 pb-10 sm:px-6 sm:pt-32 sm:pb-12 md:pt-36 md:pb-16">
        <div className="mx-auto max-w-3xl">
          <p className="mb-3 text-xs uppercase tracking-[0.25em] text-brand-primary dark:text-brand-secondary">Area Guide</p>
          <h1 className="mb-4 font-serif text-4xl font-normal leading-tight text-ink sm:text-5xl">
            Villas in Tambaram, Chennai
          </h1>
          <p className="text-lg leading-relaxed text-ink/75">
            Tambaram is one of Chennai's fastest-growing residential corridors.
            With the new Kilambakkam bus terminus, expanded GST Road, and
            proximity to the airport and SIPCOT IT corridor, it offers
            excellent connectivity for families seeking premium gated villa
            communities.
          </p>
        </div>
      </section>

      {/* Connectivity */}
      <section className="bg-raised px-4 py-12 sm:px-6 sm:py-16 md:py-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-8 font-serif text-3xl font-normal text-ink sm:text-4xl">
            Connectivity from Shadhil Metro Heights
          </h2>
          <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {connectivity.map((c) => (
              <div
                key={c.label}
                className="rounded-md border border-brand-primary/15 bg-surface p-6 dark:border-chrome-text/15"
              >
                <c.icon className="mb-3 h-8 w-8 text-brand-primary dark:text-brand-secondary" />
                <p className="text-sm font-medium text-ink">{c.label}</p>
                <p className="mt-1 font-mono text-2xl text-brand-secondary-dark">{c.distance}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Nearby areas */}
      <section className="px-4 py-12 sm:px-6 sm:py-16 md:py-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-6 font-serif text-3xl font-normal text-ink sm:text-4xl">
            Nearby Localities
          </h2>
          <div className="flex flex-wrap gap-3">
            {nearbyAreas.map((area) => (
              <span
                key={area}
                className="rounded-full border border-brand-primary/20 bg-surface px-4 py-2 text-sm text-ink/70 dark:border-chrome-text/20"
              >
                <MapPin className="mr-1.5 inline h-3.5 w-3.5 text-brand-primary dark:text-brand-secondary" />
                {area}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Nearby schools, colleges, hospitals - local SEO */}
      <section className="bg-raised px-4 py-12 sm:px-6 sm:py-16 md:py-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-8 font-serif text-3xl font-normal text-ink sm:text-4xl">
            Schools, Colleges &amp; Hospitals Nearby
          </h2>
          <div className="grid gap-6 sm:gap-8 md:grid-cols-3">
            <div>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-primary dark:text-brand-secondary">Schools</h3>
              <ul className="space-y-1.5 text-sm text-ink/80">
                <li>Vels Vidhyashram Global School</li>
                <li>Velammal CBSE School</li>
                <li>Shree Niketan CBSE School</li>
                <li>Alwin Public School (CBSE)</li>
                <li>Narayana e-Techno School</li>
                <li>The Lord International School</li>
                <li>Budding Minds International School</li>
                <li>Good Earth School</li>
                <li>Vel Tech School</li>
                <li>Chaitanya School</li>
              </ul>
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-primary dark:text-brand-secondary">Colleges</h3>
              <ul className="space-y-1.5 text-sm text-ink/80">
                <li>Madras Christian College</li>
                <li>SRM University</li>
                <li>Sairam Engineering College</li>
                <li>Dhanalakshmi Engg College</li>
                <li>Balaji Medical College &amp; Hospital</li>
                <li>Crescent Engg College</li>
                <li>TMG Arts and Science College</li>
              </ul>
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-primary dark:text-brand-secondary">Hospitals</h3>
              <ul className="space-y-1.5 text-sm text-ink/80">
                <li>SRM Hospital</li>
                <li>Hindu Mission Hospital</li>
                <li>Annai Arul Hospital</li>
                <li>Rela Hospital</li>
                <li>Annai Agul Hospital</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-primary px-4 py-12 text-chrome-text sm:px-6 sm:py-16 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="mb-5 font-serif text-4xl font-normal leading-tight md:text-5xl">
            Book a site visit today.
          </h2>
          <p className="mb-10 text-lg text-chrome-text/80">
            See the villas, walk the community, talk to the team.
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
              className="inline-flex w-full sm:w-auto h-14 items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-chrome-text/60 bg-transparent px-8 text-base font-medium text-chrome-text transition-colors hover:bg-chrome-text hover:text-brand-primary"
            >
              <MessageCircle className="h-5 w-5" /> WhatsApp
            </a>
          </div>
          <Link
            href="/projects/shadhil-metro-heights"
            className={`mt-6 inline-block ${buttonVariants({ size: "lg", variant: "outline" })}`}
          >
            View Project Details <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}