// DOM events that let components in different React trees talk to each other.
//
// The homepage hero is server-rendered and the enquiry dialog mounts at the end
// of the page fragment, so the trigger cannot pass a prop or share context with
// it. A window CustomEvent is the smallest bridge.
//
// Every event name lives here on purpose: ad-hoc strings at call sites drift
// apart silently, and a typo produces a listener that never fires.

export const COOKIE_CONSENT_RESOLVED = "cookie-consent-resolved";
export const ENQUIRY_MODAL_OPEN = "enquiry-modal-open";
export const ENQUIRY_MODAL_CLOSED = "enquiry-modal-closed";

/** Used by the inline hero trigger. Ignored during SSR. */
export function openEnquiryModal(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(ENQUIRY_MODAL_OPEN));
}

/**
 * Fired when the dialog closes. The trigger lives in a different React tree, so
 * this is the only way it can keep `aria-expanded` truthful.
 */
export function announceEnquiryModalClosed(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(ENQUIRY_MODAL_CLOSED));
}

/** Fired when the cookie banner has been answered, or was already answered. */
export function announceCookieConsentResolved(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_RESOLVED));
}
