import { site } from "@/lib/site";

/**
 * Organization + WebSite structured data - injected once in the root layout
 * so every page carries it. Page-specific schemas (RealEstateListing, FAQPage,
 * BreadcrumbList) are added in their respective page components.
 */
export function StructuredData() {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: site.url,
    email: site.email,
    telephone: site.phones,
    foundingDate: String(site.foundedYear),
    address: {
      "@type": "PostalAddress",
      streetAddress: site.addresses.chennaiCorporateOffice,
      addressLocality: "Chennai",
      addressRegion: "Tamil Nadu",
      addressCountry: "IN",
    },
    sameAs: [
      site.social.instagramUrl,
      site.social.facebookUrl,
    ],
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: site.url,
    description:
      "Premium 3 to 5 BHK luxury villas in Mudichur, Tambaram, Chennai. CMDA & RERA approved. Launching at ₹6,499/sq. ft.",
    potentialAction: {
      "@type": "SearchAction",
      target: `${site.url}/projects?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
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