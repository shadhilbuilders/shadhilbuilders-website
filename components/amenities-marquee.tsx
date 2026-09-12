import Image from "next/image";
import { amenityIcon } from "@/lib/amenity-icons";
import { amenityPhoto } from "@/lib/amenity-photos";
import { MarqueeTrack } from "@/components/marquee-track";

interface AmenitiesMarqueeProps {
  items: string[];
}

/**
 * Photo-first amenity card: shows the real brochure photo with the label
 * overlaid when one exists (see lib/amenity-photos.ts), otherwise falls
 * back to an icon card of the same footprint so the row stays uniform.
 */
function AmenityCard({ label }: { label: string }) {
  const Icon = amenityIcon(label);
  const photo = amenityPhoto(label);

  return (
    <li className="relative h-44 w-72 shrink-0 overflow-hidden rounded-lg border border-brand-primary/40 bg-surface sm:h-52 sm:w-80 dark:bg-chrome-soft">
      {photo ? (
        <>
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(max-width: 640px) 288px, 320px"
            className="object-cover"
          />
          <div
            className="absolute inset-0 bg-linear-to-t from-black/75 via-black/10 to-transparent"
            aria-hidden="true"
          />
          <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-4">
            <span
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm"
              aria-hidden="true"
            >
              <Icon className="size-4" />
            </span>
            <span className="text-sm font-medium text-white drop-shadow-sm">{label}</span>
          </div>
        </>
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center">
          <span
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-brand-primary/30 bg-raised text-brand-primary dark:text-brand-secondary-light"
            aria-hidden="true"
          >
            <Icon className="size-5" />
          </span>
          <span className="text-sm font-medium leading-tight text-ink">{label}</span>
        </div>
      )}
    </li>
  );
}

function AmenityRow({ items }: { items: string[] }) {
  return (
    <ul className="flex shrink-0 items-stretch gap-4 pr-4">
      {items.map((label, i) => (
        <AmenityCard key={`${label}-${i}`} label={label} />
      ))}
    </ul>
  );
}

export function AmenitiesMarquee({ items }: AmenitiesMarqueeProps) {
  if (items.length === 0) return null;

  const staticList = (
    <ul
      className="flex flex-wrap justify-center gap-3 sm:gap-4"
      aria-label="Community amenities"
    >
      {items.map((label, i) => (
        <AmenityCard key={`${label}-${i}`} label={label} />
      ))}
    </ul>
  );

  if (items.length <= 4) {
    return <div className="mx-auto max-w-7xl px-4 sm:px-6">{staticList}</div>;
  }

  return (
    <>
      <div className="mx-auto hidden max-w-7xl px-4 motion-reduce:block sm:px-6">
        {staticList}
      </div>
      <MarqueeTrack durationSeconds={items.length * 5} label="Community amenities">
        {() => <AmenityRow items={items} />}
      </MarqueeTrack>
    </>
  );
}
