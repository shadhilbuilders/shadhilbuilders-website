"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Mounts children only when the placeholder comes near the viewport.
 *
 * The project page loads a gallery, an EMI calculator and a full lead form, all
 * of them below the fold and all of them client components. React hydrates the
 * whole tree on load, so those three cost main-thread time before the visitor
 * has scrolled past the hero. With this gate they mount when they are about to
 * be seen, which also defers any chunk a `next/dynamic` child pulls.
 *
 * `minHeight` reserves the space so the footer and the sections after it do not
 * jump when the real content arrives.
 */
export function LazyMount({
  children,
  minHeight = "24rem",
  rootMargin = "600px",
}: {
  children: React.ReactNode;
  minHeight?: string;
  rootMargin?: string;
}) {
  const [mounted, setMounted] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setMounted(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  return (
    <div ref={ref} style={mounted ? undefined : { minHeight }}>
      {mounted ? children : null}
    </div>
  );
}
