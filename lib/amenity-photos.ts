export interface AmenityPhoto {
  src: string;
  alt: string;
}

/**
 * Real brochure photos for amenities that actually have one, keyed by
 * keyword match against the amenity label. Only pairs an amenity with a
 * photo when the photo genuinely depicts that amenity - amenities without
 * a matching photo return null and fall back to an icon (see amenity-icons.ts)
 * rather than being paired with an unrelated stock or per-villa image.
 */
export function amenityPhoto(name: string): AmenityPhoto | null {
  const n = name.toLowerCase();

  if (n.includes("party")) {
    return {
      src: "/brochure-source/Slide42.JPG",
      alt: "Party hall interior at Shadhil Metro Heights clubhouse Tambaram",
    };
  }

  if (n.includes("children")) {
    return {
      src: "/brochure-source/Slide31.JPG",
      alt: "Children's play area at Shadhil Metro Heights gated community Tambaram",
    };
  }

  if (n.includes("pool")) {
    return {
      src: "/brochure-source/Slide34.JPG",
      alt: "Pergola-covered swimming pool at Shadhil Metro Heights gated community Tambaram",
    };
  }

  if (n.includes("pergola") || n.includes("balcony")) {
    return {
      src: "/brochure-source/Slide29.JPG",
      alt: "Pergola balcony lounge in a Shadhil Metro Heights villa Chennai",
    };
  }

  return null;
}
