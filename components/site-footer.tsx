import Link from "next/link";
import { site, telUrl } from "@/lib/site";

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-chrome px-6 py-12 text-chrome-text">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 grid gap-8 md:grid-cols-4">
          <div>
            <h3 className="mb-2 font-serif text-xl text-brand-gold">{site.name}</h3>
            <p className="text-sm leading-relaxed text-chrome-text/70">
              {site.experienceYears} years of building premium residential spaces across Tamil Nadu.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-gold">Navigation</h4>
            <ul className="space-y-2 text-sm text-chrome-text/80">
              <li><Link href="/" className="hover:text-brand-gold">Home</Link></li>
              <li><Link href="/projects" className="hover:text-brand-gold">Projects</Link></li>
              <li><Link href="/about" className="hover:text-brand-gold">About</Link></li>
              <li><Link href="/contact" className="hover:text-brand-gold">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-gold">Contact</h4>
            <ul className="space-y-2 text-sm text-chrome-text/80">
              {site.phones.map((phone) => (
                <li key={phone}>
                  <a href={telUrl(phone)} className="hover:text-brand-gold">{phone}</a>
                </li>
              ))}
              <li>
                <a href={`mailto:${site.email}`} className="hover:text-brand-gold">{site.email}</a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-gold">Address</h4>
            <p className="mb-2 text-sm leading-relaxed text-chrome-text/80">{site.addresses.chennaiCorporateOffice}</p>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Shadhil+Metro+Heights+Mudichur+Tambaram+Chennai"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-brand-gold hover:underline"
            >
              View on Google Maps →
            </a>
          </div>
        </div>

        <div className="mb-6 border-t border-brand-gold/20 pt-6">
          <p className="text-xs leading-relaxed text-chrome-text/60">
            <strong className="text-brand-gold">RERA Disclaimer:</strong> RERA No: [To be updated] | CMDA Approved.
            Prices, availability, specifications, images, and project details are subject to change without notice.
            Final information should be confirmed with the builder. Conceptual renders and AI-generated visuals are
            for illustration only and do not represent actual property photographs.
          </p>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 text-xs text-chrome-text/60 md:flex-row">
          <p>© {year} {site.name}. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-brand-gold">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-brand-gold">Terms &amp; Conditions</Link>
            <Link href="/disclaimer" className="hover:text-brand-gold">Disclaimer</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
