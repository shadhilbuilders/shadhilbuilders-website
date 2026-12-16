"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone, X } from "lucide-react";
import { site } from "@/lib/site";
import { ThemeToggle } from "@/components/theme-toggle";
import { CallPhoneDialog } from "@/components/call-phone-dialog";

const nav = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/emi-calculator", label: "EMI Calculator" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/feedback", label: "Feedback" },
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
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const wasOpen = useRef(false);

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

  // Close on Esc, move focus into the panel when it opens, keep Tab inside it,
  // and hand focus back to the trigger on close. Without this the drawer opened
  // with focus still on BODY, so Tab walked the page behind the overlay.
  useEffect(() => {
    if (!open) {
      if (wasOpen.current) triggerRef.current?.focus();
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;

    const panel = panelRef.current;
    if (!panel) return;

    const focusable = () =>
      Array.from(
        panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      );

    const closeButton = panel.querySelector<HTMLElement>('button[aria-label="Close menu"]');
    (closeButton ?? focusable()[0])?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey && (active === first || !panel.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const transparent = isHeroPage(pathname) && !scrolled;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          transparent
            ? "border-b border-transparent bg-transparent"
            : "border-b border-brand-primary/10 bg-raised/95 backdrop-blur supports-[backdrop-filter]:bg-raised/80 dark:border-b-chrome-text/10"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:gap-6 sm:px-6 sm:py-4">
          <Link href="/" className="flex min-h-11 items-center" aria-label={`${site.name} - Home`}>
            {/* Explicit width per breakpoint, not w-auto. Next drops the inline
                aspect-ratio style on a fixed-size image, so w-auto left the box
                dependent on when the bitmap landed. Widths follow the logo's
                1240:369 ratio, and the source is declared at 384px because the
                largest rendered width here is 215px - the old 1240px declaration
                made the optimizer serve a 3840px file into a 161px slot. */}
            <Image
              src="/brand/logo.png"
              alt={site.name}
              width={215}
              height={64}
              priority
              className="h-10 w-[134px] object-contain sm:h-14 sm:w-[188px] md:h-16 md:w-[215px]"
            />
          </Link>

          {/* Desktop nav */}
          <nav
            aria-label="Primary"
            className={`hidden items-center gap-7 text-sm lg:flex ${
              transparent
                ? "text-chrome-text"
                : "text-ink/80"
            }`}
          >
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`transition-colors hover:text-brand-primary dark:hover:text-brand-secondary ${
                  pathname === item.href
                    ? "text-brand-primary dark:text-brand-secondary"
                    : transparent
                    ? "text-chrome-text/90 hover:text-chrome-text"
                    : ""
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <ThemeToggle />
            {/* Call lives in the hero and the sticky bar on mobile; in the header
                it only added a third bordered box to a 390px bar. */}
            <span className="hidden sm:inline-flex">
              <CallPhoneDialog
                label="Call"
                size="sm"
                variant="outline"
                icon={<Phone className="h-3.5 w-3.5" />}
                className="h-9"
                ariaLabel="Call Now - choose a number"
              />
            </span>
            <Link
              href="/contact"
              className="hidden h-9 items-center rounded-sm bg-brand-primary px-3 text-xs font-semibold text-on-brand transition-colors hover:bg-brand-secondary-dark hover:text-on-brand-secondary dark:bg-brand-secondary dark:text-on-brand-secondary sm:inline-flex"
            >
              Schedule a Site Visit
            </Link>

            {/* Hamburger - mobile only (hidden ≥ lg to match desktop nav breakpoint) */}
            <button
              type="button"
              ref={triggerRef}
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="inline-flex size-11 items-center justify-center rounded-sm border border-brand-primary/60 text-brand-primary transition-colors hover:bg-brand-primary hover:text-on-brand dark:border-brand-secondary/40 dark:text-brand-secondary dark:hover:bg-brand-secondary dark:hover:text-on-brand-secondary lg:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu drawer - rendered as a sibling so it sits above the fixed header.
          `inert` when closed, not aria-hidden: every control inside the drawer was
          still focusable, which axe reports as aria-hidden-focus. inert takes the
          whole subtree out of both the tab order and the accessibility tree. */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        inert={!open}
        className={`fixed inset-0 z-30 transition-opacity duration-200 lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {/* Backdrop */}
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="absolute inset-0 h-full w-full bg-black/60"
        />

        {/* Panel */}
        <nav
          ref={panelRef}
          aria-label="Mobile primary"
          className={`absolute right-0 top-0 h-full w-full max-w-sm bg-raised text-ink shadow-xl transition-transform duration-300 ease-in-out ${
            open ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-brand-primary/10 px-4 py-3">
            <span className="font-serif text-base text-brand-primary dark:text-brand-secondary">Menu</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="inline-flex size-11 items-center justify-center rounded-sm border border-brand-primary/60 text-brand-primary hover:bg-brand-primary hover:text-on-brand dark:border-brand-secondary/40 dark:text-brand-secondary dark:hover:bg-brand-secondary dark:hover:text-on-brand-secondary"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <ul className="flex flex-col gap-1 p-4">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`block rounded-sm px-4 py-3 text-base transition-colors hover:bg-surface hover:text-brand-primary dark:hover:text-brand-secondary ${
                    pathname === item.href
                      ? "text-brand-primary dark:text-brand-secondary"
                      : "text-ink dark:text-chrome-text"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mx-4 border-t border-brand-primary/10 pt-4 dark:border-t-chrome-text/10">
            <CallPhoneDialog
              label="Call Us"
              variant="outline"
              icon={<Phone className="h-4 w-4" />}
              className="mb-2 min-h-11 w-full justify-center"
              ariaLabel="Call Now - choose a number"
            />
            <Link
              href="/contact"
              className="flex items-center justify-center rounded-sm bg-brand-primary px-4 py-3 text-sm font-semibold text-on-brand hover:bg-brand-secondary-dark hover:text-on-brand-secondary dark:bg-brand-secondary dark:text-on-brand-secondary"
            >
              Schedule a Site Visit
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
}