"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface HeroSlide {
  src: string;
  alt: string;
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

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const id = setInterval(() => {
      setActive((i) => (i + 1) % slides.length);
    }, interval);
    return () => clearInterval(id);
  }, [paused, slides.length, interval]);

  const go = (i: number) => setActive((i + slides.length) % slides.length);

  if (slides.length === 0) return null;

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Slides stack: every slide is rendered, opacity gates visibility. */}
      {slides.map((s, i) => (
        <div
          key={s.src}
          aria-hidden={i !== active}
          className={`absolute inset-0 transition-opacity duration-[1500ms] ease-in-out ${
            i === active ? "opacity-100" : "opacity-0"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={s.src}
            alt={i === active ? s.alt : ""}
            className="h-full w-full object-cover"
          />
        </div>
      ))}

      {/* Single dark gradient on top of all slides for legibility. */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-chrome/95 via-chrome/60 to-chrome/30"
        style={{ opacity: overlay / 100 }}
      />

      {/* Content */}
      <div className="relative z-10">{children}</div>

      {/* Controls — only when more than one slide. */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => go(active - 1)}
            className="absolute left-4 top-1/2 z-20 -translate-y-1/2 inline-flex size-10 items-center justify-center rounded-full bg-chrome/30 text-chrome-text backdrop-blur-sm transition-colors hover:bg-brand-gold hover:text-on-gold"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => go(active + 1)}
            className="absolute right-4 top-1/2 z-20 -translate-y-1/2 inline-flex size-10 items-center justify-center rounded-full bg-chrome/30 text-chrome-text backdrop-blur-sm transition-colors hover:bg-brand-gold hover:text-on-gold"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Dot indicators */}
          <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => go(i)}
                className={`h-2 rounded-full transition-all ${
                  i === active
                    ? "w-8 bg-brand-gold"
                    : "w-2 bg-chrome-text/50 hover:bg-chrome-text/80"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
