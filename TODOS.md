# TODOS

Deferred items from design + engineering reviews. Address when the
enquiry form is in production and these become real concerns.

## Touch target sizing (from design review)

**What:** Bump form input height from ~36px to 44px minimum (WCAG 2.5.5).
Also bump font-size from 14px to 16px to prevent iOS zoom-on-focus.
**Why:** Current inputs are below WCAG touch target guidelines. iOS
zooms on inputs smaller than 16px.
**Pros:** Full WCAG compliance, better mobile UX, no iOS zoom.
**Cons:** Changes form visual density — may look different from other
inputs on the site.
**Context:** The enquiry form uses py-2 (text-sm) giving ~36px height.
This is pre-existing design debt surfaced by the plan-design-review.
**Depends on:** Nothing — independent work.

## Rate limiting (from design review D14)

**What:** Add distributed rate limiting (Upstash Ratelimit or equivalent)
to the enquiry endpoint.
**Why:** Currently the form relies on honeypot + Zod validation. This
stops most bots but not targeted flooding. If spam volume increases,
rate limiting protects the Google Sheet and WhatsApp API quota.
**Pros:** Protection against targeted flooding, prevents WA API quota
exhaustion, keeps Google Sheet clean.
**Cons:** Requires an Upstash account (or equivalent Redis provider),
new dependency (@upstash/ratelimit), new env vars.
**Context:** Deferred per design decision D14. The project has no Redis
or rate-limit library. Add when spam becomes an actual problem.
**Depends on:** Spam becoming an actual problem.

## Error monitoring with Sentry (from design review D17)

**What:** Add Sentry SDK for structured error tracking and alerting on
server-side failures (Google Sheets, WhatsApp API).
**Why:** Currently errors go to console.error. On Vercel, these are
visible in the dashboard but ephemeral. Sentry provides structured error
tracking, alerting, search, and retention.
**Pros:** Real-time alerting on enquiry failures, structured error
search, error retention beyond serverless function lifetime.
**Cons:** Requires Sentry account, @sentry/nextjs dependency, new env
vars, minor performance overhead.
**Context:** Deferred per design decision D17. Add Sentry when the form
is in production and monitoring needs grow.
**Depends on:** Form being in production for a while.

## Playwright E2E tests (from engineering review E8)

**What:** Add Playwright E2E tests covering the 8 scenarios from the
plan (valid enquiry, no WhatsApp, invalid form, WA failures, etc.).
**Why:** Vitest covers unit logic, but the full form flow (fill form →
submit → success panel → WhatsApp) is only tested manually. E2E tests
would catch integration issues between the form, server action, and
external APIs.
**Pros:** Full automated coverage of the 8 scenarios in the plan,
regression protection for the complete flow.
**Cons:** Playwright adds browser install + config + fixtures. More
infrastructure to maintain.
**Context:** Deferred per engineering decision E8. Add when the form is
stable and changing often.
**Depends on:** Form being stable in production for a while.