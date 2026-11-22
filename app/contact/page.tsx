
import Link from "next/link";
import Image from "next/image";
import { Phone, Mail, Globe, MapPin } from "lucide-react";
import { site, telUrl, whatsappUrl } from "@/lib/site";
import { CallPhoneDialog } from "@/components/call-phone-dialog";
import { LeadForm } from "@/components/lead-form";
import { Button } from "@/components/ui/button";

import { MessageCircle } from "lucide-react";
import { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Contact",
  description: "Contact Shadhil Builders & Constructions - schedule a site visit or enquire about Shadhil Metro Heights.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <section className="px-4 pt-28 pb-16 sm:px-6 sm:pt-32 sm:pb-24 md:pt-36 md:pb-32">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <p className="mb-3 text-sm uppercase tracking-[0.2em] text-brand-primary dark:text-brand-secondary">Contact</p>
          <h1 className="text-4xl font-serif font-semibold text-ink md:text-5xl">Get in Touch</h1>
          <p className="mx-auto mt-4 max-w-2xl text-ink/70">
            Schedule a site visit or enquire about pricing and availability.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <ContactBlock icon={<Phone className="h-5 w-5" />} title="Call Us">
              {site.phones.map((phone) => (
                <a
                  key={phone}
                  href={telUrl(phone)}
                  className="block text-ink hover:text-brand-primary dark:hover:text-brand-secondary"
                >
                  {phone}
                </a>
              ))}
            </ContactBlock>
            <ContactBlock icon={<Mail className="h-5 w-5" />} title="Email">
              <a
                href={`mailto:${site.email}`}
                className="text-ink hover:text-brand-primary dark:hover:text-brand-secondary"
              >
                {site.email}
              </a>
            </ContactBlock>
            <ContactBlock icon={<Globe className="h-5 w-5" />} title="Website">
              <a
                href={site.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink hover:text-brand-primary dark:hover:text-brand-secondary"
              >
                {site.url.replace("https://", "")}
              </a>
            </ContactBlock>
            <ContactBlock icon={<MapPin className="h-5 w-5" />} title="Addresses">
              <p className="font-medium text-ink">Chennai Corporate Office</p>
              <p>{site.addresses.chennaiCorporateOffice}</p>
              <p className="mt-2 font-medium text-ink">UAE Branch</p>
              <p>{site.addresses.uaeBranch}</p>
            </ContactBlock>
            <div className="flex flex-wrap gap-3">
              <CallPhoneDialog
                label="Call Now"
                variant="dark"
                icon={<Phone className="h-4 w-4" />}
              />
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="whatsapp" className="w-full sm:w-auto">
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </Button>
              </a>
            </div>
          </div>

          {/* data-lead-form-anchor: the lead form scrolls this card (its title
              included) to the top of the viewport when a submission succeeds.
              scroll-mt clears the fixed site header. Keep both if you move it. */}
          <div
            data-lead-form-anchor
            className="scroll-mt-24 rounded-lg border border-brand-primary/20 bg-surface p-6 sm:p-8 md:scroll-mt-28 dark:border-chrome-text/15"
          >
            <h2 className="mb-6 font-serif text-2xl text-ink">Schedule a Site Visit</h2>
            <LeadForm />
          </div>
        </div>

        {/* Visited-us feedback QR. Tile is pinned to bg-white (not bg-surface)
            so the QR stays scannable in dark mode, where --color-surface flips
            near-black. The text link below is the on-screen fallback - a QR on
            a webpage can't be scanned by the device displaying it. */}
        {site.social.feedbackQrSrc && (
          <div className="mt-10 flex flex-col items-center gap-6 rounded-lg border border-brand-primary/20 bg-raised p-6 text-center sm:mt-12 sm:flex-row sm:gap-8 sm:p-8 sm:text-left dark:border-chrome-text/15">
            <a
              href="/feedback"
              aria-label="Open the feedback page"
              className="shrink-0 rounded-md bg-white p-4 ring-1 ring-black/10 dark:ring-white/15"
            >
              <Image
                src={site.social.feedbackQrSrc}
                alt="QR code linking to the Shadhil Builders feedback page"
                width={144}
                height={144}
                className="h-36 w-36 sm:h-40 sm:w-40"
              />
            </a>
            <div>
              <h2 className="mb-2 font-serif text-2xl text-ink">
                Visited us? Tell us how we did.
              </h2>
              <p className="mb-3 text-sm text-ink/70">
                The same QR is printed at our site office - scan it on your way
                out to rate your visit.
              </p>
              <Link
                href="/feedback"
                className="text-sm font-medium text-brand-primary hover:underline dark:text-brand-secondary"
              >
                Or rate your experience online →
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function ContactBlock({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-8">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-ink">
        <span className="text-brand-primary dark:text-brand-secondary">{icon}</span> {title}
      </h2>
      <div className="space-y-1 text-sm text-ink/80">{children}</div>
    </div>
  );
}