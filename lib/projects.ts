// Typed project data model. Single source of truth for all project content.
// Add a new project by appending an object to `projects` — no UI changes needed.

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

  pricing?: { label?: string; value?: string; notes?: string[] };

  documents?: { name: string; description?: string; file?: string }[];

  faq?: { question: string; answer: string }[];

  security?: { headline?: string; tagline?: string; features?: string[] };

  perVilla?: { label: string; icon: string }[];
};

// Photo paths under /public/brochure/<section>/<filename>
const PH = (section: string, filename: string) =>
  `/brochure/${section}/${encodeURIComponent(filename)}`;

export const projects: Project[] = [
  {
    slug: "shadhil-metro-heights",
    name: "Shadhil Metro Heights",
    location: "Mudichur, Tambaram, Chennai",
    status: "Phase 1 Launching",
    phases: [
      { name: "Phase 1", units: 59, config: "3 BHK Villas", status: "Launching" },
      { name: "Phase 2", units: 54, config: "3 BHK Villas", status: "Upcoming" },
    ],
    description:
      "A premium gated community of 3 BHK villas designed for openness, better ventilation, and a peaceful living environment. Phase 1 (59 villas) and Phase 2 (54 villas), all 3 BHK, sized 1700-3200 sqft.",
    heroImage: "/ai/hero-villa-exterior.png",

    stats: [
      { label: "Total Villas", value: "113" },
      { label: "Configuration", value: "3 BHK" },
      { label: "Size Range", value: "1700-3200 sqft" },
      { label: "Launch Price", value: "₹649/sqft" },
    ],

    highlights: [
      { title: "Gated Villa Community", description: "Independent villas, no wall sharing.", icon: "home" },
      { title: "100% Vasthu", description: "All villas designed Vasthu-compliant.", icon: "compass" },
      { title: "Covered Car Parking", description: "Dedicated parking per villa.", icon: "car" },
      { title: "Lift Provision", description: "Lift provision included.", icon: "arrow-up" },
      { title: "Solar Provision", description: "Solar-ready construction.", icon: "sun" },
      { title: "Clear Title Documents", description: "Transparent, verified titles.", icon: "file-check" },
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
      { src: "/ai/hero-villa-exterior.png", alt: "Villa exterior (conceptual render)", category: "Exterior" },
      { src: "/ai/interior-living.png", alt: "Living room (conceptual render)", category: "Living" },
      { src: "/ai/interior-bedroom.png", alt: "Bedroom (conceptual render)", category: "Bedroom" },
      { src: "/ai/interior-kitchen.png", alt: "Modular kitchen (conceptual render)", category: "Kitchen" },
      { src: "/ai/amenity-clubhouse.png", alt: "Clubhouse (conceptual render)", category: "Amenities" },
      { src: "/ai/amenity-pool.png", alt: "Swimming pool (conceptual render)", category: "Amenities" },
      { src: "/ai/amenity-gym.png", alt: "Gym (conceptual render)", category: "Amenities" },
      { src: "/brochure/location-map.jpg", alt: "Shadhil Metro Heights location map (brochure)", category: "Location" },
      { src: "/ai/hero-tamil-variant.png", alt: "Villa community at sunset (conceptual render)", category: "Exterior" },
      { src: PH("05_exterior_renderings", "WhatsApp Image 2026-08-24 at 1.25.11 AM (1).jpeg"), alt: "Villa streetscape rendering", category: "Exterior" },
      { src: PH("05_exterior_renderings", "WhatsApp Image 2026-08-24 at 1.25.13 AM (3).jpeg"), alt: "Building facade", category: "Exterior" },
      { src: PH("07_interiors", "WhatsApp Image 2026-08-24 at 1.25.15 AM.jpeg"), alt: "Premium interiors", category: "Interior" },
      { src: PH("07_interiors", "WhatsApp Image 2026-08-24 at 1.25.15 AM (3).jpeg"), alt: "Bedroom interior", category: "Bedroom" },
      { src: PH("07_interiors", "WhatsApp Image 2026-08-24 at 1.25.16 AM.jpeg"), alt: "Modular kitchen", category: "Kitchen" },
    ],

    floorPlans: [
      {
        name: "Ground Floor",
        image: "/ai/floor-plan-ground.png",
        dimensions: [
          { room: "Kitchen", size: "8'9\" x 11'0\"" },
          { room: "Bed Room", size: "10'1.5\" x 11'6\"" },
          { room: "Hall", size: "18'9\" x 14'6\"" },
          { room: "Car Parking", size: "17'0.5\" x 17'3\"" },
          { room: "Toilet", size: "9'1.5\" x 4'9\"" },
        ],
      },
      {
        name: "First Floor",
        image: "/ai/floor-plan-first.png",
        dimensions: [
          { room: "Bed Room 1", size: "17'9\" x 14'9\"" },
          { room: "Bed Room 2", size: "19'9\" x 14'9\"" },
          { room: "Lobby", size: "9'1.5\" x 11'7\"" },
          { room: "Balcony", size: "11'10.5\" x 4'1.5\"" },
          { room: "Store Room", size: "9'1.5\" x 4'9\"" },
        ],
      },
      {
        name: "Second Floor",
        image: "/ai/floor-plan-second.png",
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
      address: "Mudichur, Tambaram, Chennai — S.No. 149/3B, 149/5, 149/6, 153/2, 153/3, 153/4, 154, 155/1, 159/1, 159/2, 160, Varadharajapuram Village, Kundrathur Taluk, Kancheepuram District.",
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
      value: "₹649 per sqft",
      notes: [
        "Final pricing, availability, and charges must be confirmed with the builder.",
        "Registration, stamp duty, and other statutory charges are additional.",
      ],
    },

    documents: [
      { name: "CMDA Approval", description: "CMDA approved development." },
      { name: "RERA Registration", description: "RERA number to be updated." },
      { name: "Master Plan", description: "Site layout with plot numbers and areas." },
    ],

    faq: [
      { question: "Where is the project located?", answer: "Mudichur, Tambaram, Chennai." },
      { question: "What is the configuration?", answer: "All villas are 3 BHK, sized 1700-3200 sqft." },
      { question: "How many villas are there?", answer: "113 villas across Phase 1 (59) and Phase 2 (54)." },
      { question: "Is parking included?", answer: "Yes, covered car parking is included." },
      { question: "Is a modular kitchen included?", answer: "Yes, a granite platform with SS sink is included." },
      { question: "Is there a lift?", answer: "Lift provision is included." },
      { question: "What approvals are available?", answer: "CMDA approved and RERA registered (RERA number to be updated)." },
      { question: "What is the current price?", answer: "Launch price is ₹649 per sqft. Contact for current pricing." },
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
