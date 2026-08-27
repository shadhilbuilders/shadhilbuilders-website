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
      {/* Slides stack: every slide is rendered, opacity gates visibility.
          Only the active slide and the next one are eagerly loaded; the
          rest use loading="lazy" to avoid downloading off-screen images. */}
      {slides.map((s, i) => {
        const isActive = i === active;
        const isNext = i === (active + 1) % slides.length;
        const isPrev = i === (active - 1 + slides.length) % slides.length;
        const priority = isActive || isNext || isPrev;
        return (
          <div
            key={s.src}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-[1500ms] ease-in-out ${
              isActive ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={s.src}
              alt={isActive ? s.alt : ""}
              fill
              sizes="100vw"
              priority={priority}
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
                    ? "w-8 bg-brand-primary dark:bg-brand-secondary"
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