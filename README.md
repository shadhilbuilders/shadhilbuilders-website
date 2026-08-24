# Shadhil Builders & Constructions — Website

Production Next.js website for Shadhil Builders & Constructions, a Chennai-based
residential builder. The site showcases the flagship project **Shadhil Metro Heights**
and is structured so additional projects can be added without restructuring the app.

## Tech stack

- Next.js 16 (App Router, Turbopack) + React 19 + TypeScript (strict)
- Tailwind CSS v4
- shadcn/ui-style primitives (vendored in `components/ui/`)
- lucide-react icons
- react-hook-form + zod + @hookform/resolvers (lead validation)
- framer-motion (subtle section reveals; respects `prefers-reduced-motion`)

## Getting started

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # production build (static)
```

Node 20.9+ required.

## Project structure

```
app/
  layout.tsx            root layout (header, footer, skip link, sticky CTA)
  page.tsx              homepage
  actions/lead.ts       server action: validate + persist lead
  robots.ts, sitemap.ts SEO
  projects/page.tsx     project index
  projects/[slug]/page.tsx   project detail (data-driven)
  about/  contact/  privacy/  terms/  disclaimer/
components/
  site-header.tsx  site-footer.tsx  sticky-cta.tsx
  project-card.tsx  lead-form.tsx  faq-accordion.tsx  gallery.tsx
  ui/button.tsx  ui/card.tsx
lib/
  projects.ts   typed Project model + all project data
  site.ts       company constants (name, phones, addresses, whatsapp)
  lead.ts       zod schema + LeadAdapter interface + local file adapter
  analytics.ts  vendor-neutral track() helper
  seo.ts        buildMetadata() helper
  utils.ts      cn()
```

## Adding another project

1. Append a `Project` object to the `projects` array in `lib/projects.ts`.
2. Give it a unique `slug`. The routes `/projects/<slug>` and the card on `/projects`
   are generated automatically from the data. No UI changes required.

## Replacing images

Images are served from `public/brochure/<section>/<filename>`. Replace a file at the
same path to swap it, or update the `src` in `lib/projects.ts` (the `PH(...)` helper
builds the path). Put new projects' images under `public/` and reference them from the
project's `gallery`, `heroImage`, and `floorPlans`.

## Lead handling

The lead flow is: form → `lib/lead.ts` zod validation → `app/actions/lead.ts` server
action → `LeadAdapter` → storage.

The default `localFileAdapter` appends to `.data/leads.jsonl` (git-ignored, dev-safe).
To wire a real backend (Supabase, Postgres, CRM, email, Slack, HubSpot, Zoho), implement
the `LeadAdapter` interface in `lib/lead.ts` and return your adapter from
`getLeadAdapter()`. No component changes needed.

## Analytics

`lib/analytics.ts` exposes `track(event, props)`. It is vendor-neutral: it currently
no-ops unless `window.gtag` exists. To enable GA4/GTM, add the tag script in
`app/layout.tsx` and `track()` will forward events automatically. Tracked events:
`page_view`, `hero_cta_clicked`, `whatsapp_clicked`, `phone_clicked`, `project_viewed`,
`gallery_opened`, `floor_plan_opened`, `brochure_downloaded`, `directions_clicked`,
`lead_form_started`, `lead_form_submitted`, `site_visit_requested`.

## Deploying to Vercel

1. Push this repo to GitHub.
2. Import it in Vercel. Framework preset "Next.js" is auto-detected.
3. The canonical domain is `https://shadhilbuilders.com` (set in `lib/site.ts`).

## Placeholders to confirm before launch

- RERA registration number (currently "[To be updated]" in footer + project documents).
- Final canonical domain (update `lib/site.ts`).
- Which of the 5 phone numbers are current.
- Exact Google Maps embed URL for the project (currently a search link).
