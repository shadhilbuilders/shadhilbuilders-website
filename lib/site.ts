// Company-wide constants. Single source for brand identity + contact.
// NOTE: Only the two active numbers (+91 9025012311, +91 7094567877) are
// surfaced to users. WhatsApp uses 9025012311 per client instruction.
export const site = {
  name: "Shadhil Builders & Constructions",
  tagline: "Crafting Luxury, Defining Living",
  url: "https://shadhilbuilders.in",
  // T-ORG (2026-09-12): the CRM org slug the landing page sends on every
  // lead mirror so the backend resolves it -> the org id.
  orgSlug: "shadhil-builders",
  email: "shadhilbuilders@gmail.com",
  phones: [
    "+91 9025012311",
    "+91 7094567877",
  ],
  // E.164 without '+' for wa.me - WhatsApp primary per client.
  whatsappNumber: "919025012311",
  social: {
    handle: "@SHADHILBUILDERS",
    instagramUrl: "https://www.instagram.com/shadhilbuilders",
    facebookUrl: "https://www.facebook.com/share/19TfWS7rnE",
    instagramQrSrc: "/marketing/insta-qrcode.png",
    // TODO(client): provide Facebook QR image. Until then the slot renders
    // a placeholder card linking to the Facebook URL above.
    facebookQrSrc: null as string | null,
    // Feedback QR (encodes https://shadhilbuilders.in/feedback). Rendered on
    // /contact next to "Schedule a Site Visit" - the audience that has just
    // visited and can rate the experience. Also print-ready for site signage.
    feedbackQrSrc: "/qrcode/feedback_qrcode.png",
  },
  // Brand colors per client brief (Aug 2026).
  brand: {
    primary: "#001A4C",   // deep navy
    secondary: "#62B132", // green
    accent: "#c8a45c",    // gold (kept for chrome/legacy accents)
  },
  foundedYear: 2007,
  experienceYears: 18,
  projectsCount: "200+",
  addresses: {
    chennaiCorporateOffice:
      "No. 5, MRR Complex, Rajathi Kalaignar Nagar, Mannivakkam Extn., Chennai-600048.",
    akmGarden: "AKM Garden, Mudichur, Tambaram, Chennai",
    uaeBranch:
      "Flat 401, Building No 10, Muhammaliyah Street, P.O. Box 44169, Abu Dhabi, UAE. Mobile: 0504306312",
  },
};

export const whatsappUrl = `https://wa.me/${site.whatsappNumber}`;

export function telUrl(phone: string) {
  return `tel:${phone.replace(/[^+\d]/g, "")}`;
}
