import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Per-request CSP nonce.
 *
 * A nonce is only worth anything if it changes on every response, so this file
 * replaces the static policy that used to live in next.config.ts. Next reads
 * the `'nonce-...'` token back out of the Content-Security-Policy header on the
 * request and stamps it onto every script and style tag it emits, including the
 * framework bootstrap, which is why nothing in the app has to pass it around.
 *
 * `'strict-dynamic'` then lets those trusted scripts load the ones we add at
 * runtime (gtag, the Meta pixel) without listing their hosts in script-src.
 *
 * The catch, straight from the Next docs: a nonce can only be applied during
 * server rendering, so every page carrying one is dynamic. See the note in
 * app/layout.tsx where that is forced on purpose.
 */
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV === "development";

  const csp = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "img-src 'self' data: blob: https://www.googletagmanager.com https://www.facebook.com",
    // 'unsafe-eval' is React's dev-only debugging path, never in production.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    // Styles keep 'unsafe-inline': Next emits inline <style> for fonts and the
    // image placeholder, and a style tag is not a script execution surface.
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "connect-src 'self' https://www.google-analytics.com https://analytics.google.com https://www.googletagmanager.com https://connect.facebook.net https://www.facebook.com https://api.shadhilbuilders.in https://challenges.cloudflare.com",
    "frame-src https://maps.google.com https://www.google.com https://challenges.cloudflare.com",
    "upgrade-insecure-requests",
  ].join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    {
      // Skip static assets and images: they are not documents, so they have no
      // inline script to protect and the header is pure overhead on them.
      source: "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|webp|avif|svg|ico|pdf|txt|xml)$).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
