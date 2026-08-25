# Shadhil Builders & Constructions - Website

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
  actions/lead.ts       server action: validate + persist + notify
  robots.ts, sitemap.ts SEO
  projects/page.tsx     project index
  projects/[slug]/page.tsx   project detail (data-driven)
  about/  contact/  privacy/  terms/  disclaimer/
components/
  site-header.tsx  site-footer.tsx  sticky-cta.tsx
  project-card.tsx  lead-form.tsx  faq-accordion.tsx  gallery.tsx
  ui/button.tsx  ui/card.tsx
lib/
  projects.ts          typed Project model + all project data
  site.ts              company constants (name, phones, addresses, whatsapp)
  lead.ts              LeadAdapter interface + adapter selection + local file adapter
  enquiry-schema.ts    zod schema + phone normalization (client-safe, no server deps)
  enquiry-types.ts     shared enquiry domain types
  enquiry-id.ts        enquiry ID generator (ENQ-YYYYMMDD-XXXX)
  enquiry-adapter.ts   production adapter: Google Sheets + WhatsApp
  google-sheets.ts     Google Sheets helper (googleapis)
  whatsapp.ts          WhatsApp Cloud API helper (fetch)
  analytics.ts         vendor-neutral track() helper
  seo.ts               buildMetadata() helper
  utils.ts             cn()
  __tests__/           Vitest unit tests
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
action → `LeadAdapter` → storage + notifications.

The default `localFileAdapter` appends to `.data/leads.jsonl` (git-ignored, dev-safe).
When Google Sheets env vars are present, the `googleSheetsWhatsAppAdapter` is used
automatically: enquiries are saved to Google Sheets and WhatsApp notifications are
sent to two internal numbers + the customer (when opted in).

### Architecture

```
Customer → lead-form.tsx → server action → Zod validation
  → honeypot check (silent fake success for bots)
  → normalizePhone (E.164)
  → googleSheetsWhatsAppAdapter
    → generate enquiry ID (ENQ-YYYYMMDD-XXXX)
    → await Google Sheets append (primary record)
    → Promise.allSettled([WhatsApp #1, WhatsApp #2, Customer WhatsApp])
    → return enquiryId + delivery statuses
  → success panel (or error banner)
```

### Google Sheets setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a project.
3. Enable the **Google Sheets API** (APIs & Services → Library → search "Google Sheets API" → Enable).
4. Create a service account: APIs & Services → Credentials → Create Credentials → Service Account.
5. Generate a JSON key for the service account (Keys tab → Add Key → JSON).
6. Note the **service account email** (looks like `name@project.iam.gserviceaccount.com`).
7. Create a Google Sheet. In the first row, add headers (see `SHEET_HEADERS` in `lib/google-sheets.ts`).
8. Share the Google Sheet with the service account email (Share → add email → Editor).
9. Copy the **Sheet ID** from the URL: `https://docs.google.com/spreadsheets/d/{SHEET_ID}/edit`.
10. Set these environment variables:

```
GOOGLE_SERVICE_ACCOUNT_EMAIL=name@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n"
GOOGLE_SHEET_ID=your-sheet-id
GOOGLE_SHEET_NAME=Shadhil Enquiries
```

Note: The private key in the JSON file contains real newlines. When pasting into
`.env.local` or Vercel env vars, replace newlines with `\n` or wrap the value in
quotes. The code handles both `\\n` and real newlines.

### Meta WhatsApp Cloud API setup

1. Create a [Meta Business account](https://business.facebook.com/).
2. Go to [Meta for Developers](https://developers.facebook.com/) and create an app.
3. Add the **WhatsApp** product to your app.
4. Note the **Phone Number ID** (WhatsApp → Phone numbers tab).
5. Generate a **permanent access token** (System User → Add → Generate token → select WhatsApp permissions).
6. Configure the **sender phone number** (the WhatsApp Business number).
7. Create and submit **two message templates** for Meta approval:
   - **Internal enquiry notification** (`WHATSAPP_INTERNAL_TEMPLATE_NAME`):
     10 body parameters: `{{1}}` Enquiry ID, `{{2}}` Name, `{{3}}` Phone,
     `{{4}}` WhatsApp, `{{5}}` Email, `{{6}}` Requirement, `{{7}}` Contact Method,
     `{{8}}` Preferred Date, `{{9}}` Preferred Time, `{{10}}` Message
   - **Customer confirmation** (`WHATSAPP_CUSTOMER_TEMPLATE_NAME`):
     2 body parameters: `{{1}}` Customer first name, `{{2}}` Enquiry ID
8. Set these environment variables:

```
WHATSAPP_ACCESS_TOKEN=your-permanent-token
WHATSAPP_PHONE_NUMBER_ID=your-phone-number-id
WHATSAPP_INTERNAL_TEMPLATE_NAME=internal_enquiry_notification
WHATSAPP_CUSTOMER_TEMPLATE_NAME=customer_enquiry_confirmation
WHATSAPP_TEMPLATE_LANGUAGE=en
WHATSAPP_RECIPIENT_1=919025012311
WHATSAPP_RECIPIENT_2=917094567877
```

Recipient numbers must be in E.164 format (country code + number, no `+`).

### Testing WhatsApp

To test without sending real messages, use Meta's test phone number (available in
the WhatsApp API setup dashboard). You can add test recipients to a allowlist.

### Failure handling

- Google Sheets is the primary record. If it fails, the enquiry is considered failed.
- WhatsApp notifications use `Promise.allSettled` — individual failures are logged
  but do not invalidate the enquiry.
- Customer WhatsApp is skipped when: no WhatsApp number provided, or no opt-in given.
- All errors are logged via `console.error` (visible in Vercel dashboard).
- No raw API errors are exposed to the customer.

### Environment variables

See `.env.example` for the complete list. Never put real credentials in `.env.example`.
Use `.env.local` for local development and Vercel project settings for production.
No `NEXT_PUBLIC_` prefixed secrets — all credentials are server-side only.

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
3. The canonical domain is `https://shadhilbuilders.in` (set in `lib/site.ts`).

## Placeholders to confirm before launch

- RERA registration number (currently "[To be updated]" in footer + project documents).
- Final canonical domain (update `lib/site.ts`).
- Which of the 5 phone numbers are current.
- Exact Google Maps embed URL for the project (currently a search link).
