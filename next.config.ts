import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Brochure images are served from /public/brochure-source/ (same origin).
    // next/image will optimize, resize, and serve them as WebP/AVIF automatically.
    formats: ["image/avif", "image/webp"],
    remotePatterns: [],
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Content-Security-Policy is set per request in proxy.ts, because the
          // nonce has to change on every response and this file is evaluated once.
          // frame-ancestors there covers modern browsers; this is for older ones.
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
