"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { track } from "@/lib/analytics";
import { announceCookieConsentResolved } from "@/lib/ui-events";

const CONSENT_KEY = "cookie-consent-v1";

export function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(CONSENT_KEY);
    if (!stored) {
      setShow(true);
      return;
    }
    // Returning visitor: the banner never renders, so nothing would tell the
    // enquiry dialog that consent is settled. Announce it here; the dialog also
    // reads the key itself, so this is belt and braces, not the only path.
    announceCookieConsentResolved();
  }, []);

  function accept() {
    localStorage.setItem(CONSENT_KEY, "accepted");
    setShow(false);
    track("cookie_consent_accepted");
    announceCookieConsentResolved();
  }

  function decline() {
    localStorage.setItem(CONSENT_KEY, "declined");
    setShow(false);
    track("cookie_consent_declined");
    announceCookieConsentResolved();
  }

  if (!show) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-brand-primary/20 bg-raised shadow-lg md:bottom-0 dark:border-t-chrome-text/20"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-sm text-ink/80">
          We use cookies to improve your experience and analyze site traffic.
          By clicking "Accept", you consent to the use of cookies under the{" "}
          <Link href="/privacy" className="underline underline-offset-4 text-brand-primary dark:text-brand-secondary">
            Privacy Policy
          </Link>
          . See our{" "}
          <Link href="/disclaimer" className="underline underline-offset-4 text-brand-primary dark:text-brand-secondary">
            Disclaimer
          </Link>{" "}
          for more details.
        </p>
        <div className="flex shrink-0 gap-3">
          <button
            onClick={decline}
            className="rounded-sm border border-ink/20 px-4 py-2 text-sm font-medium text-ink/70 transition-colors hover:bg-surface"
          >
            Decline
          </button>
          <button
            onClick={accept}
            className="rounded-sm bg-brand-primary px-4 py-2 text-sm font-medium text-on-brand transition-colors hover:bg-brand-primary-dark hover:text-on-brand dark:bg-brand-secondary dark:text-on-brand-secondary dark:hover:bg-brand-secondary-dark dark:hover:text-on-brand-secondary"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}