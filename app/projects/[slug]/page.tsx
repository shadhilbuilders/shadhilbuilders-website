import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin, Phone, MessageCircle, Check, X, ArrowRight, Download, Navigation,
  BedDouble, Utensils, Sun, Dumbbell, Film,
  Camera, Building2, PartyPopper, Baby, Footprints, ShieldCheck, Sparkles, Waves,
  Trees, Lock, UserCheck, Clock,
  Plane, TrainFront, BusFront, Warehouse, Bike, CarFront,
  School, Hospital, UtensilsCrossed, TreePine, ShoppingBag, GraduationCap,
  Building, Layers, Grid3x3, DoorOpen, Bath, Plug, Droplet, Paintbrush,
  MoveUp, ArrowUp, Car, Package,
} from "lucide-react";
import { getProject, projects } from "@/lib/projects";
import { buildMetadata } from "@/lib/seo";
import { site, telUrl, whatsappUrl } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Gallery } from "@/components/gallery";
import { FaqAccordion } from "@/components/faq-accordion";
import { LeadForm } from "@/components/lead-form";
import { HeroSlider, type HeroSlide } from "@/components/hero-slider";

const projectHeroSlides: HeroSlide[] = [
  { src: "/ai/hero-villa-exterior.png", alt: "Premium modern villas at Shadhil Metro Heights" },
  { src: "/ai/hero-slider-1-twilight.png", alt: "Shadhil Metro Heights villas at twilight" },
  { src: "/ai/hero-slider-2-aerial.png", alt: "Aerial view of the gated villa community" },
  { src: "/ai/hero-slider-3-pool.png", alt: "Resort-style swimming pool and clubhouse" },
  { src: "/ai/hero-slider-4-interior.png", alt: "Spacious luxury villa living room" },
  { src: "/ai/hero-slider-5-clubhouse.png", alt: "Premium clubhouse at the villa community" },
];

const villaIcons: Record<string, typeof BedDouble> = {
  bed: BedDouble,
  utensils: Utensils,
  sun: Sun,
  dumbbell: Dumbbell,
  film: Film,
};

/** Pick a lucide icon for an amenity/security string by keyword match. */
function amenityIcon(name: string) {
  const n = name.toLowerCase();
  if (n.includes("camera") || n.includes("cctv") || n.includes("security camera"))
    return Camera;
  if (n.includes("club")) return Building2;
  if (n.includes("party")) return PartyPopper;
  if (n.includes("children")) return Baby;
  if (n.includes("walk")) return Footprints;
  if (n.includes("gym")) return Dumbbell;
  if (n.includes("yoga")) return Sparkles;
  if (n.includes("pool")) return Waves;
  if (n.includes("natural") || n.includes("green") || n.includes("garden") || n.includes("tree"))
    return Trees;
  if (n.includes("24/7") || n.includes("gated") || n.includes("trained")) return Clock;
  if (n.includes("visitor")) return UserCheck;
  if (n.includes("surveillance")) return Camera;
  if (n.includes("secure") || n.includes("locked") || n.includes("community")) return Lock;
  return ShieldCheck;
}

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
    description: project.description ?? `${project.name} — ${project.location}`,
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

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Residence",
    name: project.name,
    address: { "@type": "PostalAddress", addressLocality: "Tambaram", addressRegion: "Chennai", addressCountry: "IN" },
    url: `${site.url}/projects/${project.slug}`,
    description: project.description,
  };

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Project hero */}
      <section className="relative flex min-h-[60vh] items-end overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <HeroSlider slides={projectHeroSlides} overlay={70} />
        </div>
        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-16 text-chrome-text">
          <p className="mb-2 flex items-center gap-1.5 text-sm text-brand-gold">
            <MapPin className="h-4 w-4" /> {project.location}
          </p>
          <h1 className="mb-2 font-serif text-4xl font-semibold md:text-6xl">{project.name}</h1>
          {project.status && (
            <p className="mb-6 inline-block rounded-sm bg-brand-gold px-3 py-1 text-sm font-semibold text-on-gold">
              {project.status}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <Link href="/contact"><Button size="lg">Schedule a Site Visit</Button></Link>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="whatsapp"><MessageCircle className="h-5 w-5" /> WhatsApp</Button>
            </a>
            <a href={telUrl(site.phones[0])}>
              <Button size="lg" variant="outline" className="bg-chrome/50"><Phone className="h-5 w-5" /> Call</Button>
            </a>
          </div>
        </div>
      </section>

      {/* Overview + stats */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 grid grid-cols-2 gap-6 md:grid-cols-4">
            {project.stats.map((s) => (
              <Card key={s.label}>
                <CardContent className="text-center">
                  <p className="font-serif text-3xl font-bold text-ink">{s.value}</p>
                  <p className="mt-1 text-xs uppercase tracking-wide text-ink/60">{s.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="grid gap-12 md:grid-cols-2">
            <div>
              <h2 className="mb-4 font-serif text-3xl text-ink">Project Overview</h2>
              <p className="text-lg leading-relaxed text-ink/80">{project.description}</p>
            </div>
            <div>
              <h3 className="mb-4 font-serif text-2xl text-ink">Project Highlights</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {project.highlights.map((h) => (
                  <div key={h.title} className="rounded-lg border border-brand-gold/20 bg-surface p-4">
                    <p className="flex items-center gap-2 font-medium text-ink">
                      <Check className="h-4 w-4 shrink-0 text-brand-gold" /> {h.title}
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
        <section className="bg-raised px-6 py-16">
          <div className="mx-auto max-w-7xl">
            <h2 className="mb-8 text-center font-serif text-3xl text-ink">Phases</h2>
            <div className="grid gap-6 md:grid-cols-2">
              {project.phases.map((phase) => (
                <Card key={phase.name}>
                  <CardContent>
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="font-serif text-xl text-ink">{phase.name}</h3>
                      <span
                        className={`rounded-sm px-2 py-0.5 text-xs font-semibold ${
                          phase.status === "Launching"
                            ? "bg-brand-gold text-on-gold"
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
      <section className="bg-raised px-6 py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-8 text-center font-serif text-3xl text-ink">Gallery</h2>
          <Gallery images={project.gallery} />
        </div>
      </section>

      {/* Floor plans */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-8 text-center font-serif text-3xl text-ink">Floor Plans</h2>
          <p className="mx-auto mb-10 max-w-2xl text-center text-sm text-ink/60">
            Conceptual layouts — final dimensions confirmed at booking.
          </p>

          {/* Each floor: one card with image + dimension table inside */}
          <div className="grid gap-6 md:grid-cols-3">
            {project.floorPlans.map((fp) => (
              <Card key={fp.name}>
                <CardContent>
                  <h3 className="mb-3 font-serif text-xl text-ink">{fp.name}</h3>

                  {/* Floor plan image, clipped inside the same card */}
                  <div className="mb-4 overflow-hidden rounded-md border border-brand-gold/30 bg-surface">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={fp.image}
                      alt={`${fp.name} plan`}
                      loading="lazy"
                      className="w-full object-contain"
                    />
                  </div>

                  {/* Dimension table for this floor, inside the same card */}
                  {fp.dimensions && (
                    <table className="w-full text-left text-sm">
                      <tbody>
                        {fp.dimensions.map((d) => (
                          <tr key={d.room} className="border-t border-brand-gold/10">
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
      <section className="bg-raised px-6 py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-8 text-center font-serif text-3xl text-ink">Amenities</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {project.amenities.map((a) => {
              const Icon = amenityIcon(a);
              return (
                <div key={a} className="flex flex-col items-center gap-3 rounded-lg border border-brand-gold/40 bg-surface p-5 text-center">
                  <span className="inline-flex size-11 items-center justify-center rounded-full border border-brand-gold/30 bg-chrome text-brand-gold">
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="text-sm font-medium leading-tight text-ink">{a}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Per-villa features */}
      {project.perVilla && (
        <section className="px-6 py-16">
          <div className="mx-auto max-w-5xl">
            <h2 className="mb-4 text-center font-serif text-3xl text-ink">Inside Every Villa</h2>
            <p className="mb-8 text-center text-ink/60">What each 3 BHK villa is designed around.</p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
              {project.perVilla.map((f) => {
                const Icon = villaIcons[f.icon] ?? Check;
                return (
                  <div key={f.label} className="flex flex-col items-center gap-3 rounded-lg border border-brand-gold/40 bg-surface p-5 text-center">
                    <span className="inline-flex size-11 items-center justify-center rounded-full border border-brand-gold/30 bg-chrome text-brand-gold">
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
        <section className="bg-raised px-6 py-16">
          <div className="mx-auto max-w-5xl">
            <h2 className="mb-2 text-center font-serif text-3xl text-ink">{project.security.headline ?? "Security"}</h2>
            {project.security.tagline && (
              <p className="mb-8 text-center text-ink/70">{project.security.tagline}</p>
            )}
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {project.security.features?.map((f) => {
                const Icon = amenityIcon(f);
                return (
                  <div key={f} className="flex items-center gap-3 rounded-lg border border-brand-gold/40 bg-surface p-4">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-brand-gold/30 bg-chrome text-brand-gold">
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
      <section className="px-6 py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-8 text-center font-serif text-3xl text-ink">What&apos;s Included</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-lg border border-brand-gold/20 bg-surface p-8">
              <h3 className="mb-4 font-serif text-xl text-ink">Included</h3>
              <ul className="space-y-2">
                {project.included.map((i) => (
                  <li key={i} className="flex items-center gap-2 text-ink/80">
                    <Check className="h-4 w-4 text-brand-gold" /> {i}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-brand-gold/20 bg-raised p-8">
              <h3 className="mb-4 font-serif text-xl text-ink">Not Included</h3>
              <ul className="space-y-2">
                {project.notIncluded.map((i) => (
                  <li key={i} className="flex items-center gap-2 text-ink/60">
                    <X className="h-4 w-4 text-red-400" /> {i}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Specifications */}
      <section className="bg-raised px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-8 text-center font-serif text-3xl text-ink">Specifications</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {project.specifications.map((cat) => {
              const Icon = specCategoryIcon(cat.category);
              return (
                <Card key={cat.category}>
                  <CardContent>
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-brand-gold">
                      <span className="inline-flex size-7 items-center justify-center rounded-full border border-brand-gold/40 bg-chrome text-brand-gold">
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
      <section className="px-6 py-16">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="mb-6 font-serif text-3xl text-ink">Pricing</h2>
          {project.pricing ? (
            <>
              <p className="mb-2 text-sm uppercase tracking-wide text-brand-gold">{project.pricing.label}</p>
              <p className="mb-6 font-serif text-5xl font-bold text-ink">{project.pricing.value}</p>
              {project.pricing.notes?.map((n) => (
                <p key={n} className="mb-2 text-sm text-ink/60">{n}</p>
              ))}
            </>
          ) : (
            <p className="text-lg text-ink/70">Contact for current pricing.</p>
          )}
        </div>
      </section>

      {/* Approvals / documents */}
      <section className="bg-raised px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-8 text-center font-serif text-3xl text-ink">Approvals &amp; Documents</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {project.documents?.map((doc) => (
              <Card key={doc.name}>
                <CardContent>
                  <h3 className="mb-2 font-medium text-ink">{doc.name}</h3>
                  <p className="mb-4 text-sm text-ink/70">{doc.description}</p>
                  {doc.file ? (
                    <a href={doc.file} download className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-gold">
                      <Download className="h-4 w-4" /> Download
                    </a>
                  ) : (
                    <span className="text-sm text-ink/50">Details coming soon</span>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-8 text-center font-serif text-3xl text-ink">Location</h2>
          {project.locationDetails?.address && (
            <p className="mb-6 text-center text-ink/70">{project.locationDetails.address}</p>
          )}

          {/* Connectivity */}
          {project.locationDetails?.connectivity && (
            <div className="mb-8">
              <h3 className="mb-4 font-serif text-xl text-ink">Connectivity</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {project.locationDetails.connectivity.map((c) => {
                  const Icon = connectivityIcon(c.name);
                  return (
                    <div key={c.name} className="flex flex-col items-center gap-2 rounded-lg border border-brand-gold/40 bg-surface p-4 text-center">
                      <Icon className="h-5 w-5 text-brand-gold" />
                      <p className="text-sm font-medium text-ink">{c.name}</p>
                      <p className="font-mono text-sm text-brand-gold">{c.distance}</p>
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
                      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-brand-gold">
                        <CatIcon className="h-4 w-4" /> {n.category}
                      </h3>
                      <ul className="space-y-1.5">
                        {n.items.map((item) => (
                          <li key={item} className="flex items-center gap-2 text-sm text-ink/80">
                            <Check className="h-3.5 w-3.5 shrink-0 text-brand-gold" /> {item}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          <div className="mb-8 overflow-hidden rounded-lg border border-brand-gold/40">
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
            <p className="bg-surface px-4 py-2 text-center text-xs text-ink/60">
              12.914832°N, 80.065323°E — Varadarajapuram, Sriperumbudur, Kanchipuram Dist., Tamil Nadu 600132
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
      <section className="bg-raised px-6 py-16">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-8 text-center font-serif text-3xl text-ink">Frequently Asked Questions</h2>
          {project.faq && <FaqAccordion items={project.faq} />}
        </div>
      </section>

      {/* Lead form */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-2xl">
          <div className="rounded-lg border border-brand-gold/20 bg-surface p-8">
            <h2 className="mb-6 font-serif text-2xl text-ink">Enquire About {project.name}</h2>
            <LeadForm />
          </div>
        </div>
      </section>
    </div>
  );
}
