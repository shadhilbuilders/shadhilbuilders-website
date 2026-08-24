// Company-wide constants. Single source for brand identity + contact.
export const site = {
  name: "Shadhil Builders & Constructions",
  tagline: "Premium Luxury Villas",
  url: "https://shadhilbuilders.com",
  email: "shadhilbuilders@gmail.com",
  phones: [
    "+91 90922 56799",
    "+91 84899 76799",
    "+91 70942 08186",
    "+91 9025012311",
    "+91 7094567877",
  ],
  // E.164 without '+' for wa.me
  whatsappNumber: "919092256799",
  social: { handle: "@SHADHILBUILDERS" },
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
