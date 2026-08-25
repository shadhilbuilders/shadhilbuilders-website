import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Brochure images are served from /public/brochure-source/ (same origin).
    // next/image will optimize, resize, and serve them as WebP/AVIF automatically.
    formats: ["image/avif", "image/webp"],
    remotePatterns: [],
  },
};

export default nextConfig;