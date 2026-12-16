"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface HeroSlide {
  src: string;
  alt: string;
  width?: number;
  height?: number;
}

interface HeroSliderProps {
  slides: HeroSlide[];
  /** ms between auto-advance (default 6000) */
  interval?: number;
  /** Overlay opacity 0-100 (default 70). Higher = darker for legible text. */
  overlay?: number;
  /** Content shown centered over the slider. */
  children?: React.ReactNode;
}

export function HeroSlider({
  slides,
  interval = 6000,
  overlay = 70,
  children,
}: HeroSliderProps) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  // The slide that just stopped being active. It stays mounted for the length
  // of the crossfade, then leaves the DOM so the slide count in the document
  // does not creep back up to "all of them".
  const [retiring, setRetiring] = useState<number | null>(null);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const id = setInterval(() => {
      setActive((i) => (i + 1) % slides.length);
    }, interval);
    return () => clearInterval(id);
  }, [paused, slides.length, interval]);

  useEffect(() => {
    if (active === 0) return;
    setRetiring((active - 1 + slides.length) % slides.length);
    const id = window.setTimeout(() => setRetiring(null), 1600);
    return () => window.clearTimeout(id);
  }, [active, slides.length]);

  // The next slide mounts only once the page is idle. Mounting it with the
  // first render put its 22 KB in flight next to the hero image, and under
  // mobile throttling that split is the LCP request's own bandwidth. The
  // auto-advance interval is six seconds, so there is time to spare.
  const [nextReady, setNextReady] = useState(false);
  useEffect(() => {
    const idle =
      typeof requestIdleCallback === "function"
        ? requestIdleCallback(() => setNextReady(true), { timeout: 2500 })
        : window.setTimeout(() => setNextReady(true), 2000);
    return () => {
      if (typeof requestIdleCallback === "function" && typeof idle === "number") cancelIdleCallback(idle);
      else window.clearTimeout(idle as number);
    };
  }, []);

  const go = (i: number) => setActive((i + slides.length) % slides.length);

  if (slides.length === 0) return null;

  return (
    <div
      className="relative isolate h-full w-full overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Only the visible slide and the one after it are in the DOM. Rendering
          all seven put 178 KB of images in flight during the LCP window on a
          mobile connection, which is what the simulated LCP was actually
          measuring. The next slide mounts while it is still hidden, so the
          1500ms crossfade always has something to fade in. */}
      {slides.map((s, i) => {
        const isActive = i === active;
        const isNext = nextReady && i === (active + 1) % slides.length;
        const isRetiring = i === retiring;
        if (!isActive && !isNext && !isRetiring) return null;
        const priority = isActive;
        return (
          // The incoming slide rides on top at z-10 and fades in; the one it
          // replaces stays fully opaque underneath until the fade ends, then
          // unmounts. Without that layering the swap would flash the navy
          // hero background halfway through the transition.
          <div
            key={s.src}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-[1500ms] ease-in-out ${
              isActive ? "z-10 opacity-100" : isRetiring ? "z-0 opacity-100" : "z-0 opacity-0"
            }`}
          >
            <Image
              src={s.src}
              alt={isActive ? s.alt : ""}
              fill
              sizes="100vw"
              priority={priority}
              fetchPriority={priority ? "high" : "auto"}
              loading={priority ? undefined : "eager"}
              className="h-full w-full object-cover"
            />
          </div>
        );
      })}

      {/* Single dark gradient on top of all slides for legibility.
          Kept light - the page adds its own directional gradient for text. */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-chrome/60 via-chrome/20 to-transparent"
        style={{ opacity: overlay / 100 }}
      />

      {/* Content */}
      <div className="relative z-10">{children}</div>

      {/* Controls - only when more than one slide. */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => go(active - 1)}
            className="absolute left-4 top-1/2 z-20 hidden -translate-y-1/2 size-10 items-center justify-center rounded-full bg-chrome/30 text-chrome-text backdrop-blur-sm transition-colors hover:bg-brand-primary hover:text-on-brand md:inline-flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => go(active + 1)}
            className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 size-10 items-center justify-center rounded-full bg-chrome/30 text-chrome-text backdrop-blur-sm transition-colors hover:bg-brand-primary hover:text-on-brand md:inline-flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Dot indicators. The dot stays 8px visually, but the button wraps a
              44px hit area - the house rule is 44px for anything outside running
              text, and a finger is not a cursor. */}
          <div className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 items-center">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === active ? "true" : undefined}
                onClick={() => go(i)}
                className="flex size-11 items-center justify-center rounded-full"
              >
                <span
                  className={`h-2 rounded-full transition-all ${
                    i === active
                      ? "w-8 bg-brand-primary dark:bg-brand-secondary"
                      : "w-2 bg-chrome-text/50 hover:bg-chrome-text/80"
                  }`}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}