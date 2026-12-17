import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { connection } from "next/server";
import { Geist, Geist_Mono, Noto_Serif } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StickyMobileCTA } from "@/components/sticky-cta";
import { CookieConsent } from "@/components/cookie-consent";
import { StructuredData } from "@/components/structured-data";
import { ConsentGatedAnalytics } from "@/components/consent-gated-analytics";
import { site } from "@/lib/site";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });
// Noto Serif Tamil used to be loaded here for three weights and shipped on every
// page. Nothing on the site renders Tamil, so it was ~140 KB of fonts and four
// @font-face blocks for nothing. Re-add it only when Tamil copy actually lands.
const notoSerif = Noto_Serif({
  variable: "--font-noto-serif",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

const SITE_DESCRIPTION =
  "Shadhil Builders & Constructions builds premium 3 to 5 BHK luxury villas in Mudichur, Tambaram, Chennai. CMDA approved. Launching at ₹6,499/sq. ft.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} - Luxury Villas in Mudichur, Tambaram, Chennai`,
    template: `%s - ${site.name}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: site.name,
  // The homepage carries its own canonical in app/page.tsx; this is the
  // fallback for any route that renders without page metadata of its own.
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  openGraph: {
    title: `${site.name} - Luxury Villas in Mudichur, Tambaram`,
    description: SITE_DESCRIPTION,
    type: "website",
    url: site.url,
    siteName: site.name,
    locale: "en_IN",
    // og:image comes from app/opengraph-image.tsx via the file convention. It
    // used to be pinned to /og-image.png, which never existed in /public.
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} - Luxury Villas in Mudichur, Tambaram`,
    description: SITE_DESCRIPTION,
  },
  formatDetection: { telephone: false, address: false, email: false },
  icons: {
    icon: [
      { url: "/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: "/favicon/apple-touch-icon.png", sizes: "180x180" }],
    other: [
      { url: "/favicon/site.webmanifest", rel: "manifest" },
      { url: "/favicon/favicon.ico", rel: "icon" },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0f1a" },
  ],
  colorScheme: "light dark",
};

const themeInitScript = `
try {
  var t = localStorage.getItem('theme');
  if (t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark');
  }
} catch (e) {}
`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // A CSP nonce only exists per request, so nothing carrying one can be frozen
  // at build time. connection() opts every route under this layout into dynamic
  // rendering, which is the documented requirement for nonce-based CSP. The
  // cost is real and deliberate: the pages are longer edge-cached at build time.
  await connection();
  // Next stamps the nonce onto the scripts it generates itself, not onto a
  // hand-written one. Without this the theme script below is blocked by our own
  // policy in production, which is a flash of the light palette for every
  // dark-mode visitor. proxy.ts is the only place that mints the value.
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html
      lang="en-IN"
      className={`${geistSans.variable} ${geistMono.variable} ${notoSerif.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Theme before first paint: the alternative is a flash of the wrong
            palette on every load for dark-mode visitors. */}
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-surface pb-16 text-ink md:pb-0">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-brand-primary focus:px-4 focus:py-2 focus:text-on-brand"
        >
          Skip to main content
        </a>
        <SiteHeader />
        <StructuredData />
        <main id="main-content" className="flex-1">{children}</main>
        <SiteFooter />
        <StickyMobileCTA />
        <CookieConsent />
        <ConsentGatedAnalytics />
      </body>
    </html>
  );
}
