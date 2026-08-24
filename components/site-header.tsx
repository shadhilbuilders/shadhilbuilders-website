"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone, X } from "lucide-react";
import { site, telUrl } from "@/lib/site";
import { ThemeToggle } from "@/components/theme-toggle";

const nav = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/** Pages that have a full-bleed hero image at the top of the page. */
function isHeroPage(pathname: string): boolean {
  if (pathname === "/") return true;
  // Project detail pages (`/projects/<slug>`) have a hero; the listing page doesn't.
  return pathname.startsWith("/projects/") && pathname !== "/projects";
}

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu whenever route changes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock body scroll while mobile menu is open.
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Close on Esc.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const transparent = isHeroPage(pathname) && !scrolled;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          transparent
            ? "border-b border-transparent bg-transparent"
            : "border-b border-brand-gold/20 bg-chrome/95 backdrop-blur supports-[backdrop-filter]:bg-chrome/80"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:gap-6 sm:px-6 sm:py-4">
          <Link href="/" className="flex items-center gap-2 sm:gap-3">
            <span
              aria-hidden
              className="inline-flex size-8 items-center justify-center rounded-sm border border-brand-gold/60 bg-chrome-soft font-serif text-base text-brand-gold sm:text-lg"
            >
              S
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-serif text-base tracking-wide text-brand-gold sm:text-lg">
                SHADHIL
              </span>
              <span className="hidden text-[10px] uppercase tracking-[0.18em] text-chrome-text/85 sm:inline">
                Builders &amp; Constructions
              </span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-sm text-chrome-text/85 lg:flex"
          >
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`transition-colors hover:text-brand-gold ${
                  pathname === item.href ? "text-brand-gold" : ""
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <a
              href={telUrl(site.phones[0])}
              aria-label={`Call ${site.phones[0]}`}
              className="hidden h-8 items-center gap-2 rounded-sm border border-brand-gold/60 px-3 text-xs font-medium text-brand-gold transition-colors hover:bg-brand-gold hover:text-on-gold sm:inline-flex"
            >
              <Phone className="h-3.5 w-3.5" /> Call
            </a>
            <Link
              href="/contact"
              className="hidden h-8 items-center rounded-sm bg-brand-gold px-3 text-xs font-semibold text-on-gold transition-colors hover:bg-brand-gold-dark hover:text-chrome-text sm:inline-flex"
            >
              Schedule a Site Visit
            </Link>

            {/* Hamburger — mobile only (hidden ≥ lg to match desktop nav breakpoint) */}
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="inline-flex size-9 items-center justify-center rounded-sm border border-brand-gold/60 text-brand-gold transition-colors hover:bg-brand-gold hover:text-on-gold lg:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu drawer — rendered as a sibling so it sits above the fixed header. */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        aria-hidden={!open}
        className={`fixed inset-0 z-30 transition-opacity duration-200 lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {/* Backdrop */}
        <button
          type="button"
          tabIndex={open ? 0 : -1}
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="absolute inset-0 h-full w-full bg-black/60"
        />

        {/* Panel */}
        <nav
          aria-label="Mobile primary"
          className={`absolute right-0 top-0 h-full w-full max-w-sm bg-chrome text-chrome-text shadow-xl transition-transform duration-300 ease-in-out ${
            open ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-brand-gold/20 px-4 py-3">
            <span className="font-serif text-base text-brand-gold">Menu</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="inline-flex size-9 items-center justify-center rounded-sm border border-brand-gold/60 text-brand-gold hover:bg-brand-gold hover:text-on-gold"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <ul className="flex flex-col gap-1 p-4">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  tabIndex={open ? 0 : -1}
                  className={`block rounded-sm px-4 py-3 text-base transition-colors hover:bg-chrome-soft hover:text-brand-gold ${
                    pathname === item.href
                      ? "text-brand-gold"
                      : "text-chrome-text"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mx-4 border-t border-brand-gold/20 pt-4">
            <a
              href={telUrl(site.phones[0])}
              tabIndex={open ? 0 : -1}
              className="mb-2 flex items-center justify-center gap-2 rounded-sm border border-brand-gold/60 px-4 py-3 text-sm font-medium text-brand-gold hover:bg-brand-gold hover:text-on-gold"
            >
              <Phone className="h-4 w-4" /> Call {site.phones[0]}
            </a>
            <Link
              href="/contact"
              tabIndex={open ? 0 : -1}
              className="flex items-center justify-center rounded-sm bg-brand-gold px-4 py-3 text-sm font-semibold text-on-gold hover:bg-brand-gold-dark hover:text-chrome-text"
            >
              Schedule a Site Visit
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
}
