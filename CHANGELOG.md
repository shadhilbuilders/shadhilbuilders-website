# Changelog

All notable changes to this project will be documented in this file.

## [1.1.0] - 2026-08-31

### Added
- Customer feedback page at /feedback: 1-5 star rating plus optional name,
  phone, project visited, and message. Customers can rate a site visit in
  under a minute - no account, no puzzle.
- Feedback entry points everywhere: header nav, footer nav, and a
  "Leave feedback" link in the enquiry success panel.
- Feedback rows stored in Supabase (RLS locked, service-role writes only),
  with a local JSONL fallback in development.
- Bot defenses on the public write path: honeypot + 10/hour rate limiting
  (Upstash, fails open with logged warnings) + Cloudflare Turnstile
  verification (server-side, fails open).
- Feedback analytics events (started / submitted / failed).
