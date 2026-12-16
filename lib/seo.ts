import type { Metadata } from "next";
import { site } from "@/lib/site";

/**
 * Shared metadata for every page below the root layout.
 *
 * `images` is set explicitly here. app/opengraph-image.tsx does NOT propagate
 * into routes that return their own `openGraph` object, and every page below
 * this one does, which left ten of eleven routes with no og:image: a share of
 * /projects or the project page rendered as a bare link. `/opengraph-image` is
 * the generated 1200x630 PNG and resolves without the build hash.
 */
const SHARE_IMAGE = {
  url: `${site.url}/opengraph-image`,
  width: 1200,
  height: 630,
  alt: `${site.name} - premium luxury villas in Mudichur, Tambaram, Chennai`,
};

export function buildMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const url = `${site.url}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      siteName: site.name,
      locale: "en_IN",
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [SHARE_IMAGE.url],
    },
  };
}
