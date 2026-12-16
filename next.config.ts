import type { NextConfig } from "next";

/**
 * Origins the page actually reaches, and only those.
 *
 * Measured by grepping the tree plus reading what loads at runtime:
 * googletagmanager for GA4, connect.facebook.net for the pixel, both
 * consent gated; maps.google.com for the one embed on a project page;
 * challenges.cloudflare.com for Turnstile; api.shadhilbuilders.in for the
 * CRM mirror. Everything else the site serves comes from /public.
 *
 * 'unsafe-inline' on script-src is the one compromise here: Next's bootstrap
 * and the gtag stub are inline, and removing them needs a nonce threaded
 * through middleware. That is a follow-up, not something to half-do today.
 */
const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "img-src 'self' data: blob: https://www.googletagmanager.com https://www.facebook.com",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://connect.facebook.net https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "connect-src 'self' https://www.google-analytics.com https://analytics.google.com https://www.googletagmanager.com https://connect.facebook.net https://www.facebook.com https://api.shadhilbuilders.in https://challenges.cloudflare.com",
  "frame-src https://maps.google.com https://www.google.com https://challenges.cloudflare.com",
  // Only meaningful on https; harmless on localhost because browsers ignore it there.
  "upgrade-insecure-requests",
].join("; ");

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
          { key: "Content-Security-Policy", value: csp },
          // frame-ancestors above covers modern browsers; this is for older ones.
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
