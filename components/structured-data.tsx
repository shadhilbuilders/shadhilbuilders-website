import { site } from "@/lib/site";

/**
 * Organization + WebSite structured data - injected once in the root layout
 * so every page carries it. Page-specific schemas (RealEstateListing, FAQPage,
 * BreadcrumbList) are added in their respective page components.
 *
 * Everything here describes content the page actually shows. Two things were
 * removed because they were not true: a SearchAction pointing at
 * /projects?q={search_term_string} (no such search exists; that URL renders the
 * unfiltered list), and the bare telephone array, which strict validators read
 * as a single invalid number. Both would earn a Search Console warning for
 * markup that does not match the page.
 */
export function StructuredData() {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${site.url}/#organization`,
    name: site.name,
    alternateName: "Shadhil Builders",
    url: site.url,
    logo: {
      "@type": "ImageObject",
      url: `${site.url}/brand/logo.png`,
      width: 1240,
      height: 369,
    },
    image: `${site.url}/brand/logo.png`,
    email: site.email,
    telephone: site.phones[0],
    foundingDate: String(site.foundedYear),
    address: {
      "@type": "PostalAddress",
      streetAddress: site.addresses.chennaiCorporateOffice,
      addressLocality: "Chennai",
      addressRegion: "Tamil Nadu",
      postalCode: "600048",
      addressCountry: "IN",
    },
    contactPoint: site.phones.map((phone) => ({
      "@type": "ContactPoint",
      telephone: phone,
      contactType: "sales",
      areaServed: "IN",
      availableLanguage: ["en", "ta"],
    })),
    areaServed: [
      { "@type": "City", name: "Chennai" },
      { "@type": "Place", name: "Tambaram" },
      { "@type": "Place", name: "Mudichur" },
    ],
    sameAs: [site.social.instagramUrl, site.social.facebookUrl],
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    name: site.name,
    url: site.url,
    inLanguage: "en-IN",
    publisher: { "@id": `${site.url}/#organization` },
    description:
      "Premium 3 to 5 BHK luxury villas in Mudichur, Tambaram, Chennai. CMDA & RERA approved. Launching at ₹6,499/sq. ft.",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
    </>
  );
}
