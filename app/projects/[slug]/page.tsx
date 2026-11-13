import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  MapPin, Phone, MessageCircle, Check, X, ArrowRight, Download, Navigation,
  BedDouble, Utensils, Sun, Dumbbell, Film,
  Plane, TrainFront, BusFront, Warehouse, Bike, CarFront,
  School, Hospital, UtensilsCrossed, TreePine, ShoppingBag, GraduationCap,
  Building, Layers, Grid3x3, DoorOpen, Bath, Plug, Droplet, Paintbrush,
  MoveUp, ArrowUp, Car, Package,
} from "lucide-react";
import { amenityIcon } from "@/lib/amenity-icons";
import { getProject, projects, formatPricePerSqft, formatSizeRangeSqft } from "@/lib/projects";
import { buildMetadata } from "@/lib/seo";
import { site, whatsappUrl } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Gallery } from "@/components/gallery";
import { FaqAccordion } from "@/components/faq-accordion";
import { LeadForm } from "@/components/lead-form";
import { HeroSlider, type HeroSlide } from "@/components/hero-slider";
import { AmenitiesMarquee } from "@/components/amenities-marquee";
import { CallPhoneDialog } from "@/components/call-phone-dialog";
import { EmiCalculator } from "@/components/emi-calculator";

const projectHeroSlides: HeroSlide[] = [
  { src: "/brochure-source/Hero_light.JPG", alt: "Shadhil Metro Heights villa streetscape in Mudichur Tambaram Chennai" },
  { src: "/brochure-source/Slide6.JPG", alt: "Luxury villa exterior at Shadhil Metro Heights Tambaram" },
  { src: "/brochure-source/Slide10.JPG", alt: "Premium bedroom interior in 3 to 5 BHK villa Shadhil Metro Heights" },
  { src: "/brochure-source/Slide19.JPG", alt: "Spacious living room in Shadhil Metro Heights luxury villa Chennai" },
  { src: "/brochure-source/Slide34.JPG", alt: "Clubhouse and amenities at Shadhil Metro Heights gated community Tambaram" },
  { src: "/brochure-source/Slide41.JPG", alt: "Community amenities and landscaped gardens at Shadhil Metro Heights Chennai" },
  { src: "/brochure-source/Slide8.JPG", alt: "Shadhil Metro Heights villa streetscape in Mudichur Tambaram Chennai" },
];

const villaIcons: Record<string, typeof BedDouble> = {
  bed: BedDouble,
  utensils: Utensils,
  sun: Sun,
  dumbbell: Dumbbell,
  film: Film,
};

/** Pick a transport icon for a connectivity destination by keyword. */
function connectivityIcon(name: string) {
  const n = name.toLowerCase();
  if (n.includes("airport")) return Plane;
  if (n.includes("rail") || n.includes("train")) return TrainFront;
  if (n.includes("bus") || n.includes("kilambakkam")) return BusFront;
  if (n.includes("sipcot") || n.includes("omr") || n.includes("oragadam") || n.includes("sriperumbudur"))
    return Warehouse;
  if (n.includes("mepz")) return Bike;
  return CarFront;
}

/** Pick a nearby-category icon. */
function nearbyCategoryIcon(category: string) {
  const c = category.toLowerCase();
  if (c.includes("school")) return School;
  if (c.includes("college") || c.includes("education") || c.includes("university")) return GraduationCap;
  if (c.includes("hospital") || c.includes("health") || c.includes("clinic")) return Hospital;
  if (c.includes("restaurant") || c.includes("food") || c.includes("cafe") || c.includes("dining"))
    return UtensilsCrossed;
  if (c.includes("recreation") || c.includes("park") || c.includes("entertainment")) return TreePine;
  return ShoppingBag;
}

/** Pick a Specifications category icon by keyword. */
function specCategoryIcon(category: string) {
  const c = category.toLowerCase();
  if (c.includes("structure")) return Building;
  if (c.includes("foundation")) return Layers;
  if (c.includes("floor")) return Grid3x3;
  if (c.includes("door") || c.includes("window")) return DoorOpen;
  if (c.includes("kitchen")) return Utensils;
  if (c.includes("bath") || c.includes("toilet")) return Bath;
  if (c.includes("electric")) return Plug;
  if (c.includes("plumb")) return Droplet;
  if (c.includes("paint")) return Paintbrush;
  if (c.includes("stair")) return MoveUp;
  if (c.includes("lift")) return ArrowUp;
  if (c.includes("park")) return Car;
  return Package;
}

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return buildMetadata({
    title: project.name,
    description: project.description ?? `${project.name} - ${project.location}`,
    path: `/projects/${project.slug}`,
  });
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  // Single source of truth: when structured pricing is populated, derive
  // the pricing block's display value and the two matching stats entries
  // from it instead of relying on hand-typed strings that can drift.
  const derivedPricingValue =
    project.pricing?.pricePerSqft != null
      ? formatPricePerSqft(project.pricing.pricePerSqft)
      : project.pricing?.value;

  const derivedStats = project.stats.map((s) => {
    if (s.label === "Launch Price" && project.pricing?.pricePerSqft != null) {
      return { ...s, value: formatPricePerSqft(project.pricing.pricePerSqft, "short") };
    }
    if (s.label === "Size Range" && project.pricing?.sizeRangeSqft != null) {
      return { ...s, value: formatSizeRangeSqft(project.pricing.sizeRangeSqft) };
    }
    return s;
  });

  // One entity, not two. A Residence node and a RealEstateListing node were both
  // emitted for the same project, with the Residence address claiming
  // addressLocality "Tambaram" and addressRegion "Chennai" (Chennai is a city,
  // not a region). RealEstateListing is the accurate type for a listing and the
  // one that can carry an Offer, so it is what ships.

  const faqJsonLd = project.faq
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: project.faq.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      }
    : null;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site.url },
      { "@type": "ListItem", position: 2, name: "Projects", item: `${site.url}/projects` },
      { "@type": "ListItem", position: 3, name: project.name, item: `${site.url}/projects/${project.slug}` },
    ],
  };

  const realEstateJsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    "@id": `${site.url}/projects/${project.slug}#listing`,
    name: project.name,
    url: `${site.url}/projects/${project.slug}`,
    description: project.description,
    image: project.heroImage ? `${site.url}${project.heroImage}` : undefined,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Mudichur, Tambaram",
      addressRegion: "Tamil Nadu",
      addressCountry: "IN",
    },
    // `price` has to be a number. It used to be the display string
    // "₹6,499/sq. ft.", which validators reject outright.
    offers:
      project.pricing?.pricePerSqft != null
        ? {
            "@type": "Offer",
            price: project.pricing.pricePerSqft,
            priceCurrency: "INR",
            availability: "https://schema.org/PreOrder",
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              price: project.pricing.pricePerSqft,
              priceCurrency: "INR",
              unitCode: "FTK",
              unitText: "sq. ft.",
            },
          }
        : undefined,
  };

  return (
    <div>
      {faqJsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(realEstateJsonLd) }} />

      {/* Project hero */}
      <section className="relative flex min-h-[60svh] items-end overflow-hidden bg-brand-primary sm:min-h-[75vh]">
        <div className="absolute inset-0">
          <HeroSlider slides={projectHeroSlides} overlay={55} />
        </div>
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-12 text-chrome-text sm:px-6 sm:py-16">
          <p className="mb-2 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-brand-secondary sm:mb-3 sm:text-xs md:text-sm">
            <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> {project.location}
          </p>
          <h1 className="mb-3 font-serif text-3xl font-medium leading-[1.05] tracking-tight sm:mb-4 sm:text-4xl md:text-5xl lg:text-6xl">
            {project.name}
          </h1>
          {project.status && (
            <p className="mb-4 inline-block rounded-sm border border-brand-secondary/60 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-brand-secondary sm:mb-6 sm:px-3 sm:py-1 sm:text-xs">
              {project.status}
            </p>
          )}
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <CallPhoneDialog
              label="Call Now"
              size="lg"
              variant="default"
              icon={<Phone className="h-5 w-5" />}
              className="h-14 px-8 text-base"
              ariaLabel="Call Now - choose a number"
            />
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="whatsapp" className="w-full sm:w-auto h-14 px-8 text-base">
                <MessageCircle className="h-5 w-5" /> WhatsApp
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Overview + stats */}
      <section className="px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-4">
            {derivedStats.map((s) => (
              <Card key={s.label}>
                <CardContent className="text-center">
                  <p className="font-serif text-2xl font-bold text-ink sm:text-3xl">{s.value}</p>
                  <p className="mt-1 text-xs uppercase tracking-wide text-ink/70">{s.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="grid gap-8 sm:gap-12 md:grid-cols-2">
            <div>
              <h2 className="mb-4 font-serif text-3xl text-ink sm:text-4xl">Project Overview</h2>
              <p className="text-lg leading-relaxed text-ink/80">{project.description}</p>
            </div>
            <div>
              <h3 className="mb-4 font-serif text-2xl text-ink sm:text-3xl">Project Highlights</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {project.highlights.map((h) => (
                  <div key={h.title} className="rounded-lg border border-brand-primary/20 bg-surface p-4">
                    <p className="flex items-center gap-2 font-medium text-ink">
                      <Check className="h-4 w-4 shrink-0 text-brand-primary dark:text-brand-secondary" /> {h.title}
                    </p>
                    {h.description && <p className="mt-1 text-xs text-ink/70">{h.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Phases */}
      {project.phases && (
        <section className="bg-raised px-4 py-12 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-7xl">
            <h2 className="mb-8 text-center font-serif text-3xl text-ink sm:text-4xl">Phases</h2>
            <div className="grid gap-6 md:grid-cols-2">
              {project.phases.map((phase) => (
                <Card key={phase.name}>
                  <CardContent>
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="font-serif text-xl text-ink">{phase.name}</h3>
                      <span
                        className={`rounded-sm px-2 py-0.5 text-xs font-semibold ${
                          phase.status === "Launching"
                            ? "bg-brand-primary text-on-brand dark:bg-brand-secondary dark:text-on-brand-secondary"
                            : "bg-surface text-ink/70"
                        }`}
                      >
                        {phase.status}
                      </span>
                    </div>
                    <p className="text-sm text-ink/70">
                      <strong className="text-ink">{phase.units} villas</strong> · {phase.config}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Gallery */}
      <section className="bg-raised py-12 sm:py-16">
        <div className="mx-auto mb-8 max-w-7xl px-4 sm:px-6">
          <h2 className="text-center font-serif text-3xl text-ink sm:text-4xl">Gallery</h2>
        </div>
        <Gallery images={project.gallery} />
      </section>

      {/* Floor plans */}
      <section className="px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-8 text-center font-serif text-3xl text-ink sm:text-4xl">Floor Plans</h2>
          <p className="mx-auto mb-10 max-w-2xl text-center text-sm text-ink/70">
            Conceptual layouts - final dimensions confirmed at booking.
          </p>

          {/* Each floor: one card with image + dimension table inside */}
          <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
            {project.floorPlans.map((fp) => (
              <Card key={fp.name}>
                <CardContent>
                  <h3 className="mb-3 font-serif text-xl text-ink">{fp.name}</h3>

                  {/* Floor plan image, clipped inside the same card */}
                  <div className="relative mb-4 overflow-hidden rounded-md border border-brand-primary/30 bg-surface aspect-[3/2] dark:border-chrome-text/20">
                    <Image
                      src={fp.image}
                      alt={`${fp.name} floor plan - ${project.name}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="w-full object-contain"
                    />
                  </div>

                  {/* Dimension table for this floor, inside the same card */}
                  {fp.dimensions && (
                    <table className="w-full text-left text-sm">
                      <tbody>
                        {fp.dimensions.map((d) => (
                          <tr key={d.room} className="border-t border-brand-primary/10 dark:border-t-chrome-text/10">
                            <td className="py-1.5 font-medium text-ink">{d.room}</td>
                            <td className="py-1.5 font-mono text-ink/70">{d.size}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Amenities */}
      <section className="bg-raised py-12 sm:py-16">
        <div className="mx-auto mb-8 max-w-7xl px-4 sm:px-6">
          <h2 className="mb-2 text-center font-serif text-3xl text-ink sm:text-4xl">Amenities</h2>
          <p className="text-center text-sm text-ink/70">
            {project.amenities.length} community features
          </p>
        </div>
        <AmenitiesMarquee items={project.amenities} />
      </section>

      {/* Per-villa features */}
      {project.perVilla && (
        <section className="px-4 py-12 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-5xl">
            <h2 className="mb-2 text-center font-serif text-3xl text-ink sm:text-4xl">Inside Every Villa</h2>
            <p className="mb-8 text-center text-ink/70">What each 3 to 5 BHK villa is designed around.</p>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 md:grid-cols-5">
              {project.perVilla.map((f) => {
                const Icon = villaIcons[f.icon] ?? Check;
                return (
                  <div key={f.label} className="flex flex-col items-center gap-3 rounded-lg border border-brand-primary/40 bg-surface p-5 text-center">
                    <span className="inline-flex size-11 items-center justify-center rounded-full border border-brand-primary/30 bg-raised text-brand-primary dark:bg-chrome-soft dark:text-brand-secondary-light">
                      <Icon className="h-5 w-5" />
                    </span>
                    <p className="text-sm font-medium leading-tight text-ink">{f.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Secured community */}
      {project.security && (
        <section className="bg-raised px-4 py-12 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-5xl">
            <h2 className="mb-2 text-center font-serif text-3xl text-ink sm:text-4xl">{project.security.headline ?? "Security"}</h2>
            {project.security.tagline && (
              <p className="mb-8 text-center text-ink/70">{project.security.tagline}</p>
            )}
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {project.security.features?.map((f) => {
                const Icon = amenityIcon(f);
                return (
                  <div key={f} className="flex items-center gap-3 rounded-lg border border-brand-primary/40 bg-surface p-4">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-brand-primary/30 bg-raised text-brand-primary dark:bg-chrome-soft dark:text-brand-secondary-light">
                      <Icon className="h-4 w-4" />
                    </span>
                    <p className="text-sm text-ink/80">{f}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Included / Not included */}
      <section className="px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-8 text-center font-serif text-3xl text-ink sm:text-4xl">What&apos;s Included</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-lg border border-brand-primary/20 bg-surface p-5 sm:p-8 dark:border-chrome-text/15">
              <h3 className="mb-4 font-serif text-xl text-ink">Included</h3>
              <ul className="space-y-2">
                {project.included.map((i) => (
                  <li key={i} className="flex items-center gap-2 text-ink/80">
                    <Check className="h-4 w-4 text-brand-primary dark:text-brand-secondary" /> {i}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-brand-primary/20 bg-raised p-8 dark:border-chrome-text/15">
              <h3 className="mb-4 font-serif text-xl text-ink">Not Included</h3>
              <ul className="space-y-2">
                {project.notIncluded.map((i) => (
                  <li key={i} className="flex items-center gap-2 text-ink/70">
                    <X className="h-4 w-4 text-red-400" /> {i}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Specifications */}
      <section className="bg-raised px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-8 text-center font-serif text-3xl text-ink sm:text-4xl">Specifications</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {project.specifications.map((cat) => {
              const Icon = specCategoryIcon(cat.category);
              return (
                <Card key={cat.category}>
                  <CardContent>
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-brand-primary dark:text-brand-secondary">
                      <span className="inline-flex size-7 items-center justify-center rounded-full border border-brand-primary/40 bg-raised text-brand-primary dark:bg-chrome-soft dark:text-brand-secondary-light">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      {cat.category}
                    </h3>
                    {cat.items.map((item) => (
                      <div key={item.label} className="mb-2">
                        <p className="text-sm font-medium text-ink">{item.label}</p>
                        <p className="text-sm leading-relaxed text-ink/70">{item.value}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-8 text-center font-serif text-3xl text-ink sm:text-4xl lg:mb-10">Pricing</h2>
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:items-center lg:gap-12">
            <div className="text-center lg:text-left">
              {project.pricing ? (
                <>
                  <p className="mb-2 text-sm uppercase tracking-wide text-brand-primary dark:text-brand-secondary">{project.pricing.label}</p>
                  <p className="mb-6 font-serif text-4xl font-bold text-ink sm:text-5xl">{derivedPricingValue}</p>
                  {project.pricing.notes?.map((n) => (
                    <p key={n} className="mb-2 text-sm text-ink/70">{n}</p>
                  ))}
                </>
              ) : (
                <p className="text-lg text-ink/70">Contact for current pricing.</p>
              )}
            </div>
            <div className="mx-auto w-full max-w-md lg:mx-0 lg:max-w-none">
              <EmiCalculator
                projectName={project.name}
                pricePerSqft={project.pricing?.pricePerSqft}
                sizeRangeSqft={project.pricing?.sizeRangeSqft}
                floorPlanSizes={project.pricing?.floorPlanSizes}
                enquireBase=""
              />
            </div>
          </div>
        </div>
      </section>

      {/* Approvals / documents */}
      <section className="bg-raised px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-8 text-center font-serif text-3xl text-ink sm:text-4xl">Approvals &amp; Documents</h2>
          <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
            {project.documents?.map((doc) => (
              <Card key={doc.name}>
                <CardContent>
                  <h3 className="mb-2 font-medium text-ink">{doc.name}</h3>
                  <p className="mb-4 text-sm text-ink/70">{doc.description}</p>
                  {doc.file ? (
                    <a href={doc.file} download className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-primary dark:text-brand-secondary">
                      <Download className="h-4 w-4" /> Download
                    </a>
                  ) : (
                    <span className="text-sm text-ink/70">Details coming soon</span>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Brochure PDF download */}
          <div className="mt-6 flex flex-col items-center gap-4 rounded-lg border border-brand-primary/30 bg-surface p-6 text-center sm:flex-row sm:justify-between sm:text-left dark:border-chrome-text/20">
            <div>
              <h3 className="mb-1 font-serif text-xl text-ink">Project Brochure</h3>
              <p className="text-sm text-ink/70">Full colour brochure with floor plans, specifications, and amenities.</p>
            </div>
            <a
              href="/Shadhil_Metro_Heights_Broucher.pdf"
              download
              className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-brand-primary px-6 text-sm font-medium text-on-brand transition-colors hover:bg-brand-primary-dark dark:bg-brand-secondary dark:text-on-brand-secondary dark:hover:bg-brand-secondary-dark"
            >
              <Download className="h-4 w-4" /> Download Brochure (PDF)
            </a>
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-8 text-center font-serif text-3xl text-ink sm:text-4xl">Location</h2>
          {project.locationDetails?.address && (
            <p className="mb-6 text-center text-ink/70">{project.locationDetails.address}</p>
          )}

          {/* Connectivity */}
          {project.locationDetails?.connectivity && (
            <div className="mb-8">
              <h3 className="mb-4 font-serif text-xl text-ink sm:text-2xl">Connectivity</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {project.locationDetails.connectivity.map((c) => {
                  const Icon = connectivityIcon(c.name);
                  return (
                    <div key={c.name} className="flex flex-col items-center gap-2 rounded-lg border border-brand-primary/40 bg-surface p-4 text-center">
                      <Icon className="h-5 w-5 text-brand-primary dark:text-brand-secondary" />
                      <p className="text-sm font-medium text-ink">{c.name}</p>
                      <p className="font-mono text-sm text-brand-primary dark:text-brand-secondary">{c.distance}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Nearby essentials */}
          {project.locationDetails?.nearby && (
            <div className="mb-8 grid gap-6 md:grid-cols-2">
              {project.locationDetails.nearby.map((n) => {
                const CatIcon = nearbyCategoryIcon(n.category);
                return (
                  <Card key={n.category}>
                    <CardContent>
                      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-brand-primary dark:text-brand-secondary">
                        <CatIcon className="h-4 w-4" /> {n.category}
                      </h3>
                      <ul className="space-y-1.5">
                        {n.items.map((item) => (
                          <li key={item} className="flex items-center gap-2 text-sm text-ink/80">
                            <Check className="h-3.5 w-3.5 shrink-0 text-brand-primary dark:text-brand-secondary" /> {item}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          <div className="mb-8 overflow-hidden rounded-lg border border-brand-primary/40 dark:border-chrome-text/30">
            <iframe
              title="Shadhil Metro Heights location map"
              src="https://maps.google.com/maps?q=12.914832,80.065323&z=15&output=embed"
              width="100%"
              height="420"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block w-full border-0"
              allowFullScreen
            />
            <p className="bg-surface px-4 py-2 text-center text-xs text-ink/70">
              12.914832°N, 80.065323°E - Varadarajapuram, Sriperumbudur, Kanchipuram Dist., Tamil Nadu 600132
            </p>
          </div>
          {project.locationDetails?.mapsUrl && (
            <div className="text-center">
              <a href={project.locationDetails.mapsUrl} target="_blank" rel="noopener noreferrer">
                <Button>
                  <Navigation className="h-4 w-4" /> Get Directions
                </Button>
              </a>
            </div>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-raised px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-8 text-center font-serif text-3xl text-ink sm:text-4xl">Frequently Asked Questions</h2>
          {project.faq && <FaqAccordion items={project.faq} />}
        </div>
      </section>

      {/* Lead form */}
      <section id="enquire" className="px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-2xl">
          <div className="rounded-lg border border-brand-primary/20 bg-surface p-8 dark:border-chrome-text/15">
            <h2 className="mb-6 font-serif text-2xl text-ink">Enquire About {project.name}</h2>
            <LeadForm projectSlug={project.slug} />
          </div>
        </div>
      </section>
    </div>
  );
}
