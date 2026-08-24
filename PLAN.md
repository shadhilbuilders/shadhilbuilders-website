# Shadhil Builders — Production Website Plan

## Restore point note
This is the authoritative build plan for the Shadhil Builders & Constructions
production website. It supersedes the single-page scaffold already in the repo.

## Premises (confirmed from extracted-content.json)
- Brand: Shadhil Builders & Constructions (Chennai, Tamil Nadu). Founded 2007,
  18+ years, 200+ projects.
- Flagship project: Shadhil Metro Heights, Mudichur, Tambaram, Chennai.
  113 villas (Phase 1 = 59, Phase 2 = 54), all 3 BHK, 1700-3200 sqft.
  CMDA + RERA approved. Launch price ₹649/sqft.
- Sister project: AKM Garden.
- Verified contact: 5 phone numbers, email, Chennai corporate office + UAE branch.
- Verified specs, floor plans (Ground/First/Second), amenities (11 core + 55+ claim),
  security (6 features), connectivity (8 distances), nearby (colleges/schools/
  hospitals/restaurants/recreation).

## Content rule
Only use values in extracted-content.json. RERA number is a placeholder.
Conceptual renders are labeled; nothing is presented as a real photo unless it is one.

## Architecture decisions
1. Multi-route App Router: /, /projects, /projects/shadhil-metro-heights, /about, /contact,
   /privacy, /terms, /disclaimer.
2. Data-driven Project model in lib/projects.ts (typed, extendable for future projects).
3. Lead capture: server action + zod validation + LeadAdapter interface (local log now,
   Supabase/CRM/email swappable later).
4. Analytics: lib/analytics.ts vendor-neutral helper (track() no-ops now, GA/GTM later).
5. shadcn/ui primitives (button, card, accordion, dialog) vendored under components/ui.
6. lucide-react icons, framer-motion for subtle reveals (respects reduced motion).

## Phases
- P1: Install deps (lucide-react, framer-motion, react-hook-form, zod, @hookform/resolvers,
  class-variance-authority, clsx, tailwind-merge).
- P2: Project data model + analytics + lead abstractions.
- P3: shadcn/ui primitives.
- P4: Homepage (company landing) + project cards.
- P5: Project detail page (hero, overview, highlights, specs, floor plans, gallery,
  amenities, included/not, pricing, approvals, location, builder, FAQ, lead form).
- P6: About, Contact, legal pages.
- P7: SEO (metadata per route, robots, sitemap, JSON-LD), README.
- P8: pnpm build + fix all errors + curl verify.

## Taste decisions (flagged)
- Color accent: gold (#c8a45c) on charcoal/cream — derived from brochure, no logo file available.
- Framer Motion: kept minimal (fade/slide on section reveal) to protect Core Web Vitals.
- Lead storage default: append to .data/leads.jsonl locally; adapter makes it swappable.
