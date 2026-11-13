// Vendor-neutral analytics abstraction.
// No vendor is hard-coded. Wire Google Analytics / GTM later by editing the
// `track` body (or a single adapter), not the components that call it.

export type AnalyticsEvent =
  | "page_view"
  | "hero_cta_clicked"
  | "whatsapp_clicked"
  | "phone_clicked"
  | "project_viewed"
  | "gallery_opened"
  | "floor_plan_opened"
  | "brochure_downloaded"
  | "directions_clicked"
  | "lead_form_started"
  | "lead_form_submitted"
  | "site_visit_requested"
  | "feedback_started"
  | "feedback_submitted"
  | "feedback_failed"
  | "cookie_consent_accepted"
  | "cookie_consent_declined"
  | "emi_calculator_used"
  | "emi_calculator_cta_clicked"
  | "enquiry_modal_shown"
  | "enquiry_modal_clicked"
  | "enquiry_modal_dismissed"
  | "enquiry_modal_submitted";

type Props = Record<string, string | number | boolean | undefined>;

/**
 * Track a conversion event. Currently a no-op (safe for server and client).
 * To enable GA4: call `window.gtag?.("event", event, props)` inside track,
 * or swap this module for an adapter.
 */
export function track(event: AnalyticsEvent, props?: Props) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", event, props);
  }
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}
