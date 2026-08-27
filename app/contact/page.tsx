
import Link from "next/link";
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

          <div className="rounded-lg border border-brand-primary/20 bg-surface p-6 sm:p-8 dark:border-chrome-text/15">
            <h2 className="mb-6 font-serif text-2xl text-ink">Schedule a Site Visit</h2>
            <LeadForm />
          </div>
        </div>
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
      <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold text-ink">
        <span className="text-brand-primary dark:text-brand-secondary">{icon}</span> {title}
      </h3>
      <div className="space-y-1 text-sm text-ink/80">{children}</div>
    </div>
  );
}