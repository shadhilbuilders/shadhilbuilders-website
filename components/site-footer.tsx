import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { site, telUrl } from "@/lib/site";

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-chrome px-4 py-10 text-chrome-text sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 grid gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="mb-4 inline-flex items-center rounded-md bg-white px-3 py-2">
              {/* Same sizing rule as the header logo: explicit widths so the
                  box never depends on load timing, and a 384px source for a
                  161px slot. */}
              <Image
                src="/brand/logo.png"
                alt={site.name}
                width={161}
                height={48}
                className="h-12 w-[161px] object-contain sm:h-14 sm:w-[188px]"
                />
            </Link>
            <p className="text-sm leading-relaxed text-chrome-text/70">
              {site.experienceYears} years of building premium residential spaces across Tamil Nadu.
            </p>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-secondary">Navigation</h2>
            <ul className="text-sm text-chrome-text/80">
              <li><Link href="/" className="inline-flex min-h-11 items-center hover:text-brand-secondary">Home</Link></li>
              <li><Link href="/projects" className="inline-flex min-h-11 items-center hover:text-brand-secondary">Projects</Link></li>
              <li><Link href="/about" className="inline-flex min-h-11 items-center hover:text-brand-secondary">About</Link></li>
              <li><Link href="/contact" className="inline-flex min-h-11 items-center hover:text-brand-secondary">Contact</Link></li>
              <li><Link href="/feedback" className="inline-flex min-h-11 items-center hover:text-brand-secondary">Feedback</Link></li>
              <li><Link href="/emi-calculator" className="inline-flex min-h-11 items-center hover:text-brand-secondary">EMI Calculator</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-secondary">Contact</h2>
            <ul className="text-sm text-chrome-text/80">
              {site.phones.map((phone) => (
                <li key={phone}>
                  <a href={telUrl(phone)} className="inline-flex min-h-11 items-center hover:text-brand-secondary">{phone}</a>
                </li>
              ))}
              <li>
                <a href={`mailto:${site.email}`} className="inline-flex min-h-11 items-center hover:text-brand-secondary">{site.email}</a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-secondary">Address</h2>
            <p className="mb-2 text-sm leading-relaxed text-chrome-text/80">{site.addresses.chennaiCorporateOffice}</p>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Shadhil+Metro+Heights+Mudichur+Tambaram+Chennai"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center text-sm text-chrome-text hover:text-brand-secondary hover:underline"
            >
              View on Google Maps
              <ArrowRight className="ml-1 inline-block h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mb-6 border-t border-brand-primary/20 pt-6">
          <p className="text-xs leading-relaxed text-chrome-text/60">
            <strong className="text-brand-secondary">Approvals:</strong> CMDA Approved.
            Prices, availability, specifications, images, and project details are subject to change without notice.
            Final information should be confirmed with the builder. Conceptual renders and AI-generated visuals are
            for illustration only and do not represent actual property photographs.
          </p>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 text-xs text-chrome-text/60 sm:flex-row md:flex-row">
          <p>© {year} {site.name}. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="inline-flex min-h-11 items-center hover:text-brand-secondary">Privacy Policy</Link>
            <Link href="/terms" className="inline-flex min-h-11 items-center hover:text-brand-secondary">Terms &amp; Conditions</Link>
            <Link href="/disclaimer" className="inline-flex min-h-11 items-center hover:text-brand-secondary">Disclaimer</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
