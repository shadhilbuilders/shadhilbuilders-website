import type { Metadata } from "next";
import { site } from "@/lib/site";

/**
 * Shared metadata for every page below the root layout.
 *
 * Note what is deliberately absent: og:image and twitter:image. Next builds
 * those from app/opengraph-image.tsx and stamps them into every route, but a
 * page that returns its own `openGraph` object replaces the layout's wholesale.
 * So each call here repeats siteName, locale and type - and leaves images to
 * the file convention, which is the only source that actually exists on disk.
 */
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
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}
