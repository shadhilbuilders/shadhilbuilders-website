// Typed project data model. Single source of truth for all project content.
// Add a new project by appending an object to `projects` - no UI changes needed.

export type Project = {
  slug: string;
  name: string;
  location: string;
  status?: string;
  description?: string;
  heroImage?: string;

  phases?: { name: string; units: number; config: string; status: string }[];

  stats: { label: string; value: string }[];

  highlights: { title: string; description?: string; icon?: string }[];

  specifications: { category: string; items: { label: string; value: string }[] }[];

  amenities: string[];

  included: string[];
  notIncluded: string[];

  gallery: { src: string; alt: string; category: string }[];

  floorPlans: { name: string; image: string; dimensions?: { room: string; size: string }[] }[];

  locationDetails?: {
    address?: string;
    mapsUrl?: string;
    latitude?: number;
    longitude?: number;
    landmarks?: string[];
    connectivity?: { name: string; distance: string }[];
    nearby?: { category: string; items: string[] }[];
  };

  pricing?: {
    label?: string;
    /**
     * Manually-typed display string. Only used as a fallback when
     * `pricePerSqft` is absent - when `pricePerSqft` is present, the
     * project page derives the display string from it instead, so there is
     * one source of truth for the number (see EMI calculator design doc,
     * "Eng Review Amendments").
     */
    value?: string;
    notes?: string[];
    /** Price per sq. ft. in rupees, e.g. 6499. Drives the EMI calculator
     *  and the derived `pricing.value`/`stats` display strings. Optional -
     *  projects without this populated fall back to the manual `value`
     *  string and render the EMI calculator's "pricing not yet available"
     *  state. */
    pricePerSqft?: number;
    /** Min/max built-up area across all unit types, in sq. ft. Drives the
     *  derived "Size Range" stat display and the EMI calculator's default
     *  price bounds. */
    sizeRangeSqft?: { min: number; max: number };
    /** Sizes (sq. ft.) of each distinct floor plan actually offered, used
     *  by the EMI calculator to default to a real unit's price instead of
     *  the abstract midpoint of `sizeRangeSqft`. Kept separate from
     *  `floorPlans` below since that array's `name` embeds the size as
     *  free text, not a clean number. */
    floorPlanSizes?: number[];
  };

  documents?: { name: string; description?: string; file?: string }[];

  faq?: { question: string; answer: string }[];

  security?: { headline?: string; tagline?: string; features?: string[] };

  perVilla?: { label: string; icon: string }[];
};

/**
 * Format a per-sq.-ft. rate as the site's existing display style.
 * - "long" (default) -> `"₹6,499 per sq. ft."` (used in the pricing block)
 * - "short" -> `"₹6,499/sq. ft."` (used in the stats grid - the site used a
 *   more compact string there before this was derived, so we preserve it)
 */
export function formatPricePerSqft(pricePerSqft: number, style: "long" | "short" = "long"): string {
  const amount = `₹${pricePerSqft.toLocaleString("en-IN")}`;
  return style === "short" ? `${amount}/sq. ft.` : `${amount} per sq. ft.`;
}

/**
 * Format a min/max sq.-ft. range as the site's existing display style, e.g.
 * `{min:1407,max:3804}` -> `"1407–3804 sq. ft."`. Deliberately no digit
 * grouping here (unlike `formatPricePerSqft`) - matches the exact string
 * this replaces (`"1407–3804 sq. ft."`) so the rendered page doesn't change.
 */
export function formatSizeRangeSqft(range: { min: number; max: number }): string {
  return `${range.min}–${range.max} sq. ft.`;
}

/** Narrow view of a project the EMI calculator can actually price. */
export type PricedProject = {
  slug: string;
  name: string;
  pricePerSqft: number;
  sizeRangeSqft: { min: number; max: number };
  floorPlanSizes: number[];
};

/** Projects with structured pricing. Unpriced projects are excluded from the
 *  standalone calculator picker (they would only show the fallback message). */
export function getPricedProjects(source: Project[] = projects): PricedProject[] {
  const priced: PricedProject[] = [];
  for (const project of source) {
    const pricing = project.pricing;
    const pricePerSqft = pricing?.pricePerSqft;
    const sizeRangeSqft = pricing?.sizeRangeSqft;
    if (pricing == null || pricePerSqft == null || sizeRangeSqft == null) continue;
    priced.push({
      slug: project.slug,
      name: project.name,
      pricePerSqft,
      sizeRangeSqft,
      floorPlanSizes: pricing.floorPlanSizes ?? [],
    });
  }
  return priced;
}

/** Resolve `?project=slug` against priced projects. Unknown/missing slug
 *  falls back to the first eligible project. */
export function pickPricedProject(
  priced: PricedProject[],
  slug: string | null | undefined
): PricedProject | undefined {
  if (priced.length === 0) return undefined;
  return priced.find((project) => project.slug === slug) ?? priced[0];
}

// All images sourced from /public/brochure-source/ (Broucher-image slides).

export const projects: Project[] = [
  {
    slug: "shadhil-metro-heights",
    name: "Shadhil Metro Heights",
    location: "Mudichur, Tambaram, Chennai",
    status: "Phase 1 Launching",
    phases: [
      { name: "Phase 1", units: 59, config: "3 to 5 BHK Villas", status: "Launching" },
      { name: "Phase 2", units: 54, config: "3 to 5 BHK Villas", status: "Upcoming" },
    ],
    description:
      "A premium gated villa community thoughtfully designed for families seeking a luxurious, secure, and peaceful lifestyle. Every villa is crafted with modern architecture, spacious interiors, and high-quality construction to deliver exceptional comfort and long-term value. The project features 114 premium 5 BHK independent luxury villas, ensuring complete privacy and a true independent living experience.",
    heroImage: "/brochure-source/Hero_light.JPG",

    // "Size Range" and "Launch Price" values below are derived at render
    // time from `pricing.sizeRangeSqft`/`pricing.pricePerSqft` (see
    // `deriveDisplayStats` in app/projects/[slug]/page.tsx) - these string
    // values are just a fallback for projects without structured pricing.
    stats: [
      { label: "Total Villas", value: "114" },
      { label: "Configuration", value: "3 to 5 BHK" },
      { label: "Size Range", value: "1407–3804 sq. ft." },
      { label: "Launch Price", value: "₹6,499/sq. ft." },
    ],

    highlights: [
      { title: "Gated Villa Community", description: "Independent villas, no wall sharing.", icon: "home" },
      { title: "100% Vasthu", description: "All villas designed Vasthu-compliant.", icon: "compass" },
      { title: "Covered Car Parking", description: "Dedicated parking per villa.", icon: "car" },
      { title: "Lift Provision", description: "Lift provision included.", icon: "arrow-up" },
      { title: "Solar Provision", description: "Solar-ready construction.", icon: "sun" },
      { title: "Clear Title Documents", description: "Transparent, verified titles.", icon: "file-check" },
      { title: "Three Phase Electricity", description: "With circuit breaker safety.", icon: "plug" },
      { title: "Automatic Water Tank", description: "Overhead tank control switch.", icon: "droplet" },
    ],

    specifications: [
      { category: "Structure", items: [{ label: "Structure", value: "RCC Framed Structure with Bricks masonry and Plastering" }] },
      { category: "Foundation", items: [{ label: "Foundation", value: "Pile Foundation Pile Cap" }] },
      { category: "Flooring", items: [{ label: "Flooring", value: "2'x2' Vitrified Tiles" }] },
      { category: "Doors & Windows", items: [{ label: "Doors", value: "Teak Wood framed door for main door and all door size is 8'x3' heights" }, { label: "Windows", value: "UPVC Windows" }] },
      { category: "Kitchen", items: [{ label: "Kitchen", value: 'Granite Platform SS Sink size 2" x 16" x 9"' }] },
      { category: "Bathrooms", items: [{ label: "Toilets", value: "Common: 1 IWC + 1 wash basin + 1 wall mixer tap. Attached: 1 EWC + 1 wall mixer tap. Wall finished with tiles up to 7' height." }] },
      { category: "Electrical", items: [{ label: "Electrical", value: "Finolex Wire, Wonder Switches, AC Points in Bed Rooms, Chimney Points in Kitchen, Two Way Control Switch for Light and Fan" }] },
      { category: "Plumbing", items: [{ label: "Plumbing", value: "CPVC Concealed Plumbing lines for hot and cold water" }] },
      { category: "Painting", items: [{ label: "Painting", value: "Inner wall finished with Brilla Wall Care Putty Premium Emulsion. Each Bedroom and Hall: one wall finished Royal Play Designs. Outer wall finished with Apex Ultima Paints." }] },
      { category: "Staircase", items: [{ label: "Staircase", value: "Steps: Gripped Tiles. Handrailing in SS." }] },
      { category: "Lift", items: [{ label: "Lift", value: "Lift Provision" }] },
      { category: "Parking", items: [{ label: "Parking", value: "Covered Car Parking" }] },
      { category: "Other", items: [{ label: "Materials", value: "ISI TMT Steel Rods; Cement: Dalmia Vajram, Ultra Tech; Electrical: Finolex, L&T Wires; Standard Chamfer Bricks; Asian Paints; ISI Certified locks; Sanitary: Parryware, Metro, Waterman" }, { label: "Additional", value: "Lift Provision, Solar Provision, CCTV" }] },
    ],

    amenities: [
      "Security Camera",
      "Club House",
      "Party Hall",
      "Children's Area",
      "Walking Path",
      "Outdoor Gym",
      "Yoga Area",
      "Security System",
      "24/7 Security",
      "Covered Swimming Pool",
      "100% Natural Living Area",
      "Underground EB",
      "Pergola Balcony",
      "Solar Street Light",
    ],

    included: [
      "Covered Car Parking",
      "Modular Kitchen (Granite platform + SS sink)",
      "Solar Provision",
      "Lift Provision",
      "CCTV",
      "Vasthu-compliant design",
    ],

    notIncluded: [
      "Interior furnishing & decor",
      "Home appliances",
      "Registration & stamp duty charges",
      "Any items not listed under inclusions",
    ],

    gallery: [
      // Curated from /public/brochure-source - only images that genuinely
      // depict what their category/alt claims (slide deck also contains
      // cover pages, text-only slides, and one generic stock photo, all
      // excluded). Each entry verified against the actual image content.
      { src: "/brochure-source/Hero_light.JPG", alt: "Shadhil Metro Heights villa streetscape in Mudichur Tambaram Chennai", category: "Exterior" },
      { src: "/brochure-source/Slide7.JPG", alt: "Row of luxury villas exterior view at Shadhil Metro Heights Tambaram", category: "Exterior" },
      { src: "/brochure-source/Slide6.JPG", alt: "Luxury villa exterior at Shadhil Metro Heights Tambaram", category: "Exterior" },
      { src: "/brochure-source/Slide17.JPG", alt: "Elegant living room interior in Shadhil Metro Heights luxury villa Chennai", category: "Living Room" },
      { src: "/brochure-source/Slide19.JPG", alt: "High-class modular kitchen in Shadhil Metro Heights villa Chennai", category: "Kitchen" },
      { src: "/brochure-source/Slide10.JPG", alt: "Premium bedroom interior in 3 to 5 BHK villa Shadhil Metro Heights", category: "Bedroom" },
      { src: "/brochure-source/Slide12.JPG", alt: "Bedroom with built-in study nook in Shadhil Metro Heights villa Chennai", category: "Bedroom" },
      { src: "/brochure-source/Slide14.JPG", alt: "Luxury marble bathroom in Shadhil Metro Heights villa Chennai", category: "Bathroom" },
      { src: "/brochure-source/Slide34.JPG", alt: "Pergola-covered swimming pool at Shadhil Metro Heights gated community Tambaram", category: "Amenities" },
      { src: "/brochure-source/Slide42.JPG", alt: "Party hall interior at Shadhil Metro Heights clubhouse Tambaram", category: "Amenities" },
      { src: "/brochure-source/Slide31.JPG", alt: "Children's play area at Shadhil Metro Heights gated community Tambaram", category: "Amenities" },
      { src: "/brochure-source/Slide36.jpg", alt: "Master plan site layout with plot numbers for Shadhil Metro Heights villas", category: "Master Plan" },
      { src: "/brochure-source/Slide45.jpg", alt: "Location map showing connectivity from Shadhil Metro Heights to Tambaram Chennai", category: "Location" },
    ],

    floorPlans: [
      {
        name: "Villa Type 1 - 2,704 sq. ft.",
        image: "/brochure-source/Slide37.jpg",
        dimensions: [
          { room: "Kitchen", size: "8'9\" x 11'0\"" },
          { room: "Bed Room", size: "10'1.5\" x 11'6\"" },
          { room: "Hall", size: "18'9\" x 14'6\"" },
          { room: "Car Parking", size: "17'0.5\" x 17'3\"" },
          { room: "Toilet", size: "9'1.5\" x 4'9\"" },
        ],
      },
      {
        name: "Villa Type 2 - 1,866 sq. ft.",
        image: "/brochure-source/Slide38.jpg",
        dimensions: [
          { room: "Bed Room 1", size: "17'9\" x 14'9\"" },
          { room: "Bed Room 2", size: "19'9\" x 14'9\"" },
          { room: "Lobby", size: "9'1.5\" x 11'7\"" },
          { room: "Balcony", size: "11'10.5\" x 4'1.5\"" },
          { room: "Store Room", size: "9'1.5\" x 4'9\"" },
        ],
      },
      {
        name: "Villa Type 3 - 1,758 sq. ft.",
        image: "/brochure-source/Slide39.jpg",
        dimensions: [
          { room: "Home Theatre", size: "17'1.5\" x 17'9\"" },
          { room: "Gym", size: "17'1.5\" x 19'3\"" },
          { room: "Covered Balcony", size: "17'10.5\" x 10'9\"" },
          { room: "Lobby", size: "9'1.5\" x 11'7\"" },
          { room: "Toilet", size: "9'1.5\" x 4'9\"" },
        ],
      },
    ],

    locationDetails: {
      address: "Mudichur, Tambaram, Chennai - S.No. 149/3B, 149/5, 149/6, 153/2, 153/3, 153/4, 154, 155/1, 159/1, 159/2, 160, Varadharajapuram Village, Kundrathur Taluk, Kancheepuram District.",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Shadhil+Metro+Heights+Mudichur+Tambaram+Chennai",
      landmarks: [
        "Tambaram Railway Station",
        "Kilambakkam Bus Stand",
        "Tambaram Bus Stop",
        "TMG College",
        "200 Ft Outer Ring Road",
        "Sriperumbudur - Tambaram Road",
        "400 Ft Outer Ring Road",
      ],
      connectivity: [
        { name: "Tambaram Railway Station", distance: "7 km" },
        { name: "Tambaram Bus Terminus", distance: "7 km" },
        { name: "Vandalur Bus Terminus (Kilambakkam)", distance: "7 km" },
        { name: "MEPZ", distance: "9 km" },
        { name: "Oragadam Sipcot", distance: "12 km" },
        { name: "Sriperumbudur Sipcot", distance: "15 km" },
        { name: "Airport", distance: "16 km" },
        { name: "OMR", distance: "23 km" },
      ],
      nearby: [
        { category: "Colleges", items: ["Madras Christian College", "SRM University", "Sairam Engineering College", "Dhanalakshmi Engg College", "Balaji Medical College & Hospital", "Crescent Engg College", "TMG Arts and Science College"] },
        { category: "Schools", items: ["Vels Vidhyashram Global School", "Velammal CBSE School", "Shree Niketan CBSE School", "Alwin Public School (CBSE)", "Narayana e-Techno School", "The Lord International School", "Budding Minds International School", "Good Earth School", "Vel Tech School", "Chaitanya School"] },
        { category: "Restaurants", items: ["A2B Restaurant", "Vasantha Bhavan", "Sangeetha", "Salem R.R Restaurant", "Kudil Restaurant", "Thenmanam", "Thalappakatti Biryani"] },
        { category: "Recreation", items: ["PVR Cinemas", "Vetri Theatre", "Vidhya Theatre", "National Theatre", "Vandalur Zoo"] },
        { category: "Hospitals", items: ["SRM Hospital", "Hindu Mission Hospital", "Annai Arul Hospital", "Rela Hospital", "Annai Agul Hospital"] },
      ],
    },

    pricing: {
      label: "Launch Price",
      // Fallback string, kept for projects without structured pricing.
      // For this project, `pricing.value` is derived from `pricePerSqft` at
      // render time instead (see `formatPricePerSqft` in this file).
      value: "₹6,499 per sq. ft.",
      notes: [
        "Final pricing, availability, and charges must be confirmed with the builder.",
        "Registration, stamp duty, and other statutory charges are additional.",
        "EMI figures shown by the calculator are indicative estimates for a fully disbursed loan and do not account for staged/pre-EMI disbursement schedules typical of under-construction projects; confirm actual repayment terms with your lender.",
      ],
      pricePerSqft: 6499,
      sizeRangeSqft: { min: 1407, max: 3804 },
      floorPlanSizes: [2704, 1866, 1758],
    },

    documents: [
      { name: "CMDA Approval", description: "CMDA approved development." },
      { name: "RERA Registration", description: "RERA number pending - awaiting client confirmation." },
      { name: "Master Plan", description: "Site layout with plot numbers and areas." },
    ],

    faq: [
      { question: "Where is the project located?", answer: "Mudichur, Tambaram, Chennai." },
      { question: "What is the configuration?", answer: "All villas are 3 to 5 BHK, sized 1407–3804 sq. ft." },
      { question: "How many villas are there?", answer: "114 villas across Phase 1 (59) and Phase 2 (54)." },
      { question: "Is parking included?", answer: "Yes, covered car parking is included." },
      { question: "Is a modular kitchen included?", answer: "Yes, a granite platform with SS sink is included." },
      { question: "Is there a lift?", answer: "Lift provision is included." },
      { question: "What approvals are available?", answer: "CMDA approved and RERA registered (RERA number pending - awaiting client confirmation)." },
      { question: "What is the current price?", answer: "Launch price is ₹6,499 per sq. ft. Contact for current pricing." },
      { question: "How can I schedule a site visit?", answer: "Use the enquiry form, call, or WhatsApp us." },
    ],

    security: {
      headline: "Secured Community",
      tagline: "Complete Peace of Mind for Your Family",
      features: [
        "24/7 security surveillance",
        "Gated entry & exit",
        "Visitor management system",
        "Safe environment for families",
        "Trained security personnel",
        "CCTV Camera Surveillance",
      ],
    },

    perVilla: [
      { label: "Spacious Bedrooms", icon: "bed" },
      { label: "Modular Kitchen", icon: "utensils" },
      { label: "Covered Balcony", icon: "sun" },
      { label: "Private Gym", icon: "dumbbell" },
      { label: "Private Theatre", icon: "film" },
    ],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
