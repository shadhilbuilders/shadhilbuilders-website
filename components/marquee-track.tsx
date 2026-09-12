interface MarqueeTrackProps {
  /** Seconds for one full loop (primary + clone). */
  durationSeconds: number;
  /** Accessible name for the scrolling region. */
  label: string;
  /**
   * Force the scroll to pause regardless of hover/focus - e.g. while a
   * caller-owned overlay (like a gallery lightbox) is open. Uses an inline
   * style, which beats hover/focus-driven stylesheet rules unconditionally.
   */
  paused?: boolean;
  /** Primary track. `cloned` is true for the looping duplicate (not in the a11y tree). */
  children: (cloned: boolean) => React.ReactNode;
}

/**
 * Continuous right-to-left marquee. Content translates from 0 to -50%
 * so the duplicated track loops without a jump. Pauses on hover/focus,
 * or unconditionally when `paused` is set. Reduced-motion users never see
 * this branch — callers render a static fallback.
 */
export function MarqueeTrack({ children, durationSeconds, label, paused }: MarqueeTrackProps) {
  return (
    <div
      className="group relative overflow-hidden motion-reduce:hidden"
      aria-label={label}
    >
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-linear-to-r from-raised to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-linear-to-l from-raised to-transparent"
        aria-hidden="true"
      />
      <div
        className="flex w-max animate-marquee group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]"
        style={{
          animationDuration: `${durationSeconds}s`,
          animationPlayState: paused ? "paused" : undefined,
        }}
      >
        {children(false)}
        <div className="flex shrink-0" aria-hidden="true">
          {children(true)}
        </div>
      </div>
    </div>
  );
}
