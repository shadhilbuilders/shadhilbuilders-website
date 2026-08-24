import Link from "next/link";
import { MapPin, Phone, MessageCircle, ArrowRight, Check } from "lucide-react";
import { projects, getProject } from "@/lib/projects";
import { site, telUrl, whatsappUrl } from "@/lib/site";
import { ProjectCard } from "@/components/project-card";
import { Button } from "@/components/ui/button";

import { HeroSlider } from "@/components/hero-slider";

const featured = getProject("shadhil-metro-heights");

const heroSlides = [
  { src: "/ai/hero-villa-exterior.png", alt: "Premium modern villas at Shadhil Metro Heights" },
  { src: "/ai/hero-slider-1-twilight.png", alt: "Shadhil Metro Heights villas at twilight" },
  { src: "/ai/hero-slider-2-aerial.png", alt: "Aerial view of the gated villa community" },
  { src: "/ai/hero-slider-3-pool.png", alt: "Resort-style swimming pool and clubhouse" },
  { src: "/ai/hero-slider-4-interior.png", alt: "Spacious luxury villa living room" },
  { src: "/ai/hero-slider-5-clubhouse.png", alt: "Premium clubhouse at the villa community" },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[85vh] items-center justify-center overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <HeroSlider slides={heroSlides} overlay={70} />
        </div>
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-20 text-center text-chrome-text sm:px-6 sm:py-24">
          <p className="mb-3 text-xs uppercase tracking-[0.2em] text-brand-gold/80 sm:mb-4 sm:text-sm">
            Premium Luxury Villas
          </p>
          <h1 className="mx-auto mb-4 max-w-4xl font-serif text-3xl font-semibold leading-tight tracking-tight sm:mb-6 sm:text-5xl md:text-7xl">
            Modern Homes. Thoughtfully Built.
          </h1>
          <p className="mx-auto mb-5 max-w-3xl text-base leading-relaxed text-chrome-text/85 sm:mb-6 sm:text-lg md:text-xl">
            Discover Shadhil Metro Heights — a premium gated community of 3 BHK villas in Tambaram, Chennai.
            CMDA &amp; RERA approved. Launching at ₹649/sqft.
          </p>
          <div className="mb-6 flex flex-wrap items-center justify-center gap-2 sm:mb-8 sm:gap-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-gold px-3 py-1 text-xs font-semibold text-on-gold sm:px-4 sm:py-1.5 sm:text-sm">
              Launch Price: ₹649/sqft
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-gold/50 bg-chrome/50 px-3 py-1 text-xs font-medium text-brand-gold sm:px-4 sm:py-1.5 sm:text-sm">
              CMDA Approved
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-gold/50 bg-chrome/50 px-3 py-1 text-xs font-medium text-brand-gold sm:px-4 sm:py-1.5 sm:text-sm">
              RERA Approved
            </span>
          </div>
          <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
            <Link href="/projects/shadhil-metro-heights" className="sm:inline-flex">
              <Button size="lg" className="w-full sm:w-auto">Explore Project</Button>
            </Link>
            <Link href="/contact" className="sm:inline-flex">
              <Button size="lg" variant="outline" className="w-full bg-chrome/50 sm:w-auto">Schedule a Site Visit</Button>
            </Link>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="sm:inline-flex">
              <Button size="lg" variant="whatsapp" className="w-full sm:w-auto">
                <MessageCircle className="h-5 w-5" /> WhatsApp Us
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Trust / Key stats */}
      <section className="border-b border-brand-gold/20 bg-raised px-6 py-14">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 text-center md:grid-cols-4">
          {featured?.stats.map((s) => (
            <div key={s.label}>
              <p className="font-serif text-4xl font-bold text-ink">{s.value}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.15em] text-ink/60">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured project */}
      <section className="px-6 py-20 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <p className="mb-3 text-sm uppercase tracking-[0.2em] text-brand-gold">Featured Project</p>
            <h2 className="text-3xl font-serif font-semibold text-ink md:text-4xl">Shadhil Metro Heights</h2>
          </div>
          <div className="grid items-center gap-12 md:grid-cols-2">
            {featured?.heroImage && (
              <div className="overflow-hidden rounded-lg border border-brand-gold/20">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={featured.heroImage} alt={featured.name} className="h-full w-full object-cover" />
              </div>
            )}
            <div>
              <p className="mb-4 flex items-center gap-1.5 text-ink/70">
                <MapPin className="h-4 w-4 text-brand-gold" /> {featured?.location}
              </p>
              <p className="mb-6 text-lg leading-relaxed text-ink/85">{featured?.description}</p>
              <ul className="mb-8 space-y-2">
                {featured?.highlights.slice(0, 4).map((h) => (
                  <li key={h.title} className="flex items-center gap-2 text-ink/80">
                    <Check className="h-4 w-4 text-brand-gold" /> {h.title}
                  </li>
                ))}
              </ul>
              <Link href="/projects/shadhil-metro-heights">
                <Button>
                  View Project Details <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why Shadhil */}
      <section className="bg-raised px-6 py-20 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <p className="mb-3 text-sm uppercase tracking-[0.2em] text-brand-gold">Why Shadhil</p>
            <h2 className="text-3xl font-serif font-semibold text-ink md:text-4xl">
              Built on Trust, Delivered with Care
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { t: "Quality Construction", d: "RCC framed structure, premium materials (ISI TMT, Dalmia/UltraTech cement, Asian Paints), and 100% Vasthu-compliant design." },
              { t: "Transparent Process", d: "Clear title documents and a transparent, on-time delivery process since 2007." },
              { t: "Thoughtful Location", d: "Mudichur, Tambaram — minutes from the railway station and Kilambakkam bus stand, with strong connectivity." },
            ].map((item) => (
              <div key={item.t} className="rounded-lg border border-brand-gold/20 bg-surface p-8">
                <h3 className="mb-3 font-serif text-xl text-ink">{item.t}</h3>
                <p className="text-sm leading-relaxed text-ink/75">{item.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Projects */}
      <section className="px-6 py-20 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <p className="mb-3 text-sm uppercase tracking-[0.2em] text-brand-gold">Our Projects</p>
            <h2 className="text-3xl font-serif font-semibold text-ink md:text-4xl">Current Developments</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Lead CTA */}
      <section className="bg-chrome px-6 py-20 text-center text-chrome-text">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-4 font-serif text-3xl font-semibold md:text-4xl">Plan Your Next Home with Shadhil</h2>
          <p className="mb-8 text-lg text-chrome-text/80">
            Schedule a site visit, get price details, or talk to our team today.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/contact">
              <Button size="lg">Schedule a Site Visit</Button>
            </Link>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="whatsapp">
                <MessageCircle className="h-5 w-5" /> WhatsApp Us
              </Button>
            </a>
            <a href={telUrl(site.phones[0])}>
              <Button size="lg" variant="outline">
                <Phone className="h-5 w-5" /> Call Now
              </Button>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
