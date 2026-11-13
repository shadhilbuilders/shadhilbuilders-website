"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";

/**
 * Click-to-load replacement for the Google Maps embed.
 *
 * `loading="lazy"` on the iframe was not enough: the page still pulled the
 * whole Maps JavaScript API, about 440 KB across seven files, plus seconds of
 * main-thread work, and it dominated both TBT and LCP on the project page. The
 * map is below the fold and most visitors never touch it, so it loads on
 * request and not before.
 *
 * Server-rendered markup stays the same height as the iframe, so nothing
 * shifts when the map replaces the button.
 */
export function LazyMap({
  src,
  title,
  caption,
  height = 420,
}: {
  src: string;
  title: string;
  caption?: string;
  height?: number;
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="mb-8 overflow-hidden rounded-lg border border-brand-primary/40 dark:border-chrome-text/30">
      {loaded ? (
        <iframe
          title={title}
          src={src}
          width="100%"
          height={height}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="block w-full border-0"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setLoaded(true)}
          style={{ height }}
          className="flex w-full flex-col items-center justify-center gap-3 bg-surface text-ink transition-colors hover:bg-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-primary dark:focus-visible:ring-brand-secondary"
        >
          <MapPin className="h-8 w-8 text-brand-primary dark:text-brand-secondary" aria-hidden="true" />
          <span className="text-sm font-medium">Load interactive map</span>
          <span className="max-w-sm px-4 text-center text-xs text-ink/70">{caption}</span>
        </button>
      )}
      {caption && loaded && (
        <p className="bg-surface px-4 py-2 text-center text-xs text-ink/70">{caption}</p>
      )}
    </div>
  );
}
