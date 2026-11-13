"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, X } from "lucide-react";
import { formatPricePerSqft, getProject } from "@/lib/projects";
import { LEAD_FORM_ID } from "@/lib/lead-form-id";
import { Button } from "@/components/ui/button";
import { track, type AnalyticsEvent } from "@/lib/analytics";
import {
  announceEnquiryModalClosed,
  COOKIE_CONSENT_RESOLVED,
  ENQUIRY_MODAL_CLOSED,
  ENQUIRY_MODAL_OPEN,
  openEnquiryModal,
} from "@/lib/ui-events";

/**
 * LeadForm is the heaviest thing on the homepage: react-hook-form, zod and
 * framer-motion, ~119 KB of JS that was in the initial bundle and went unused
 * until someone opened the dialog.
 *
 * next/dynamic is deliberately not used here. It still ships a preload for the
 * chunk as soon as the wrapper mounts, which lands in the same window as the
 * hero image. A plain import() in the open handler is only fetched once the
 * dialog is actually opened.
 */
type LeadFormComponent = React.ComponentType<
  React.ComponentProps<(typeof import("@/components/lead-form"))["LeadForm"]>
>;

const CONSENT_KEY = "cookie-consent-v1";
const SHOWN_KEY = "enquiry-modal-v1";
const SUBMITTED_KEY = "enquiry-modal-submitted";
const DIALOG_ID = "enquiry-modal";
const OPEN_DELAY_MS = 8000;
const SCROLL_FRACTION = 0.75;

/** Analytics only fires for visitors who accepted cookies. */
function trackModal(event: AnalyticsEvent) {
  if (typeof window === "undefined") return;
  if (window.localStorage.getItem(CONSENT_KEY) !== "accepted") return;
  track(event);
}

/**
 * Homepage enquiry modal.
 *
 * Opens on its own once per session, but only after the cookie banner is
 * settled, eight seconds have passed and the visitor has scrolled past three
 * quarters of the viewport. Never on arrival: a full-screen overlay immediately
 * after a mobile search click is the pattern Google treats as intrusive.
 *
 * State lives in refs, not state, so a listener registered once on mount can
 * never evaluate against a stale render.
 */
export function EnquiryDialog({ projectSlug }: { projectSlug?: string }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [FormComponent, setFormComponent] = useState<LeadFormComponent | null>(null);

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const openRef = useRef(false);
  const submittedRef = useRef(false);
  const timerDoneRef = useRef(false);
  const scrolledRef = useRef(false);
  const consentRef = useRef(false);
  const droppedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  useEffect(() => {
    submittedRef.current = submitted;
  }, [submitted]);

  const show = useCallback((manual: boolean) => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;

    if (!manual) {
      if (window.sessionStorage.getItem(SHOWN_KEY)) return;
      if (window.localStorage.getItem(SUBMITTED_KEY)) return;
    }

    window.sessionStorage.setItem(SHOWN_KEY, "1");
    dialog.showModal();
    setOpen(true);
    trackModal("enquiry_modal_shown");

    // Fetch the form chunk only now, and keep the module on the component
    // instance so reopening the dialog does not refetch it.
    import("@/components/lead-form").then((mod) => {
      setFormComponent(() => mod.LeadForm);
    });

    // The field, not the close button: this dialog exists to be filled in.
    window.requestAnimationFrame(() => {
      dialog.querySelector<HTMLInputElement>('input[name="fullName"]')?.focus();
    });
  }, []);

  const evaluate = useCallback(() => {
    if (typeof window === "undefined") return;
    if (droppedRef.current || openRef.current) return;
    if (window.sessionStorage.getItem(SHOWN_KEY)) return;
    if (!consentRef.current || !timerDoneRef.current || !scrolledRef.current) return;
    if (document.visibilityState !== "visible") return;

    // Another dialog is open. Drop for the session rather than stack a second
    // focus trap, and record it so the modal cannot surprise the visitor later.
    // The :not() matters: without it this dialog matches itself on every
    // re-evaluation and marks the session dropped while it is open.
    if (document.querySelector(`dialog[open]:not(#${DIALOG_ID})`)) {
      droppedRef.current = true;
      window.sessionStorage.setItem(SHOWN_KEY, "1");
      return;
    }

    show(false);
  }, [show]);

  useEffect(() => {
    consentRef.current = Boolean(window.localStorage.getItem(CONSENT_KEY));

    const startTimer = () => {
      if (timerRef.current !== null) return;
      timerRef.current = window.setTimeout(() => {
        timerDoneRef.current = true;
        evaluate();
      }, OPEN_DELAY_MS);
    };

    if (consentRef.current) startTimer();

    const onConsent = () => {
      consentRef.current = true;
      startTimer();
      evaluate();
    };

    const onManual = () => show(true);

    const onScroll = () => {
      if (scrolledRef.current) return;
      if (window.scrollY < window.innerHeight * SCROLL_FRACTION) return;
      scrolledRef.current = true;
      window.removeEventListener("scroll", onScroll);
      evaluate();
    };

    const onVisibility = () => evaluate();

    window.addEventListener(COOKIE_CONSENT_RESOLVED, onConsent);
    window.addEventListener(ENQUIRY_MODAL_OPEN, onManual);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    evaluate();

    return () => {
      window.removeEventListener(COOKIE_CONSENT_RESOLVED, onConsent);
      window.removeEventListener(ENQUIRY_MODAL_OPEN, onManual);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [evaluate, show]);

  const handleClose = useCallback(() => {
    setOpen(false);
    setSubmitted(false);
    submittedRef.current = false;
    if (!submittedRef.current) trackModal("enquiry_modal_dismissed");
    announceEnquiryModalClosed();
  }, []);

  const handleCancel = useCallback(
    (event: React.SyntheticEvent<HTMLDialogElement>) => {
      // Never abandon a request in flight: the lead would be recorded with no
      // confirmation, and the visitor would likely submit twice.
      if (pending) event.preventDefault();
    },
    [pending]
  );

  const requestClose = useCallback(() => {
    if (pending) return;
    dialogRef.current?.close();
  }, [pending]);

  const handleBackdrop = useCallback(
    (event: React.MouseEvent<HTMLDialogElement>) => {
      if (event.target === dialogRef.current && !pending) {
        dialogRef.current?.close();
      }
    },
    [pending]
  );

  const handleSuccess = useCallback(() => {
    window.localStorage.setItem(SUBMITTED_KEY, "1");
    setSubmitted(true);
    trackModal("enquiry_modal_submitted");
  }, []);

  const project = projectSlug ? getProject(projectSlug) : undefined;
  const priceLine = project?.pricing
    ? project.pricing.pricePerSqft
      ? formatPricePerSqft(project.pricing.pricePerSqft, "short")
      : project.pricing.value
    : undefined;

  return (
    <dialog
      ref={dialogRef}
      id={DIALOG_ID}
      className="enquiry-dialog"
      aria-labelledby="enquiry-dialog-title"
      aria-describedby="enquiry-dialog-note"
      onClose={handleClose}
      onCancel={handleCancel}
      onClick={handleBackdrop}
    >
      <div className="flex max-h-[85dvh] w-[calc(100vw-2rem)] max-w-lg flex-col overflow-hidden bg-raised text-ink shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-brand-primary/20 bg-brand-primary px-5 py-4 text-chrome-text">
          <div className="min-w-0">
            <h2 id="enquiry-dialog-title" className="font-serif text-lg">
              Talk to the Shadhil team
            </h2>
            {project && priceLine && (
              <p className="mt-0.5 truncate text-xs text-chrome-text/80">
                {project.name} · {priceLine}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={requestClose}
            aria-label="Close"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-sm border border-chrome-text/40 text-chrome-text hover:bg-chrome-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {open &&
            (FormComponent ? (
              <FormComponent
                projectSlug={projectSlug}
                variant="compact"
                submitMode="external"
                source="homepage-modal"
                onSuccess={handleSuccess}
                onPendingChange={setPending}
              />
            ) : (
              <div className="flex h-40 items-center justify-center text-sm text-ink/70">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                Loading form...
              </div>
            ))}
        </div>

        {open && !submitted && (
          <div className="border-t border-brand-primary/15 bg-surface px-5 py-4 dark:border-t-chrome-text/15">
            <Button
              type="submit"
              form={LEAD_FORM_ID}
              disabled={pending}
              aria-busy={pending}
              className="w-full"
              size="lg"
            >
              {pending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                "Request a callback"
              )}
            </Button>
            <p id="enquiry-dialog-note" className="mt-2 text-center text-xs text-ink/70">
              No spam. One call, within the hour.
            </p>
          </div>
        )}
      </div>

      <style jsx>{`
        .enquiry-dialog {
          border: none;
          border-radius: 0.75rem;
          box-shadow: none;
          padding: 0;
          max-width: 100vw;
          max-height: 100dvh;
          margin: auto;
        }
        .enquiry-dialog::backdrop {
          background-color: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
        }
      `}</style>
    </dialog>
  );
}

/** Inline trigger for hero body copy. Lives in a different tree from the dialog. */
export function EnquiryOpenButton({ className }: { className?: string }) {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const onOpen = () => setExpanded(true);
    const onClosed = () => setExpanded(false);
    window.addEventListener(ENQUIRY_MODAL_OPEN, onOpen);
    window.addEventListener(ENQUIRY_MODAL_CLOSED, onClosed);
    return () => {
      window.removeEventListener(ENQUIRY_MODAL_OPEN, onOpen);
      window.removeEventListener(ENQUIRY_MODAL_CLOSED, onClosed);
    };
  }, []);

  return (
    <Button
      type="button"
      variant="link"
      size="none"
      className={className}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      onClick={() => {
        trackModal("enquiry_modal_clicked");
        openEnquiryModal();
      }}
    >
      request a callback
    </Button>
  );
}
