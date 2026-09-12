"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { track } from "@/lib/analytics";
import { MarqueeTrack } from "@/components/marquee-track";

type GalleryImage = { src: string; alt: string; category: string };

function GalleryTile({
  img,
  index,
  onOpen,
  cloned,
}: {
  img: GalleryImage;
  index: number;
  onOpen: (i: number) => void;
  cloned?: boolean;
}) {
  return (
    <button
      type="button"
      tabIndex={cloned ? -1 : undefined}
      onClick={() => onOpen(index)}
      className="group relative h-64 w-96 shrink-0 overflow-hidden rounded-lg bg-surface md:h-80 md:w-120 lg:h-96 lg:w-xl"
      aria-label={cloned ? undefined : `View ${img.alt}`}
      aria-haspopup={cloned ? undefined : "dialog"}
    >
      <Image
        src={img.src}
        alt={img.alt}
        fill
        sizes="(max-width: 768px) 384px, (max-width: 1024px) 480px, 576px"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <span className="absolute bottom-2 left-2 rounded-sm bg-chrome/70 px-2 py-0.5 text-[10px] uppercase tracking-wide text-chrome-text">
        {img.category}
      </span>
    </button>
  );
}

function GalleryRow({
  images,
  onOpen,
  cloned,
}: {
  images: GalleryImage[];
  onOpen: (i: number) => void;
  cloned?: boolean;
}) {
  return (
    <div className="flex shrink-0 items-stretch gap-4 pr-4">
      {images.map((img, i) => (
        <GalleryTile
          key={`${img.src}-${i}`}
          img={img}
          index={i}
          onOpen={onOpen}
          cloned={cloned}
        />
      ))}
    </div>
  );
}

export function Gallery({ images }: { images: GalleryImage[] }) {
  const [active, setActive] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  function open(i: number) {
    setActive(i);
    track("gallery_opened");
  }

  function close() {
    setActive(null);
  }

  function prev() {
    setActive((cur) => (cur === null ? null : (cur - 1 + images.length) % images.length));
  }

  function next() {
    setActive((cur) => (cur === null ? null : (cur + 1) % images.length));
  }

  useEffect(() => {
    if (active === null) return;
    closeBtnRef.current?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
      if (e.key === "Tab") {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const focusables = dialog.querySelectorAll<HTMLElement>(
          'button, [href], input, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [active, images.length]);

  if (images.length === 0) return null;

  const staticGrid = (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
      {images.map((img, i) => (
        <button
          key={img.src + i}
          type="button"
          onClick={() => open(i)}
          className="group relative overflow-hidden rounded-lg bg-surface"
          aria-label={`View ${img.alt}`}
          aria-haspopup="dialog"
        >
          <div className="relative h-64 w-full overflow-hidden md:h-80 lg:h-96">
            <Image
              src={img.src}
              alt={img.alt}
              fill
              sizes="(max-width: 768px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <span className="absolute bottom-2 left-2 rounded-sm bg-chrome/70 px-2 py-0.5 text-[10px] uppercase tracking-wide text-chrome-text">
            {img.category}
          </span>
        </button>
      ))}
    </div>
  );

  return (
    <div>
      {images.length <= 3 ? (
        staticGrid
      ) : (
        <>
          <div className="hidden motion-reduce:block">{staticGrid}</div>
          <MarqueeTrack
            durationSeconds={images.length * 8}
            label="Project gallery"
            paused={active !== null}
          >
            {(cloned) => (
              <GalleryRow images={images} onOpen={open} cloned={cloned} />
            )}
          </MarqueeTrack>
        </>
      )}

      {active !== null && (
        <div
          ref={dialogRef}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${images[active].alt} - image viewer`}
          onClick={close}
        >
          <button
            ref={closeBtnRef}
            onClick={close}
            aria-label="Close image viewer"
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            aria-label="Previous image"
            className="absolute left-4 hidden rounded-full bg-white/10 p-2 text-white hover:bg-white/20 md:flex"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <div
            className="relative h-[85vh] w-full max-w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={images[active].src}
              alt={images[active].alt}
              fill
              sizes="100vw"
              className="object-contain"
              priority
            />
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            aria-label="Next image"
            className="absolute right-4 hidden rounded-full bg-white/10 p-2 text-white hover:bg-white/20 md:flex"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}
    </div>
  );
}
