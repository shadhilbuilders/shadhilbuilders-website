"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { COOKIE_CONSENT_RESOLVED } from "@/lib/ui-events";

const CONSENT_KEY = "cookie-consent-v1";
const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID;

// Meta (Facebook) Pixel - campaign tracking for shadhilbuilders.in.
const META_PIXEL_ID = "1529062872583063";

/**
 * Analytics and the Meta Pixel, loaded only after the visitor accepts cookies.
 *
 * Both tags used to load on every page view from the root layout. That cost
 * about 380 KB of third-party JavaScript, roughly 0.6 s of main-thread work,
 * and set a Meta cookie before anyone consented - which Lighthouse fails under
 * Best Practices and Indian DPDP / GDPR both treat as a consent violation.
 *
 * The banner writes the decision to localStorage and fires
 * COOKIE_CONSENT_RESOLVED; this component starts from that stored value and
 * listens for the event, so a returning visitor who already accepted still gets
 * tagged without seeing the banner again.
 */
export function ConsentGatedAnalytics() {
  const [granted, setGranted] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(CONSENT_KEY) === "accepted") setGranted(true);

    const onResolved = () => {
      if (localStorage.getItem(CONSENT_KEY) === "accepted") setGranted(true);
    };

    window.addEventListener(COOKIE_CONSENT_RESOLVED, onResolved);
    return () => window.removeEventListener(COOKIE_CONSENT_RESOLVED, onResolved);
  }, []);

  if (!granted) return null;

  return (
    <>
      {GA4_ID && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              gtag('config', '${GA4_ID}');
            `}
          </Script>
        </>
      )}
      <Script id="meta-pixel" strategy="afterInteractive">
        {`
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${META_PIXEL_ID}');
          fbq('track', 'PageView');
        `}
      </Script>
    </>
  );
}
