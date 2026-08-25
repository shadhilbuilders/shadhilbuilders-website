"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Phone, X } from "lucide-react";
import { site, telUrl } from "@/lib/site";

interface CallPhoneDialogProps {
  /** Visible trigger label, e.g. "Call" or "Call Now". */
  label?: string;
  /** Optional extra classes applied to the trigger button. */
  className?: string;
  /** Optional icon shown before the label. Defaults to Phone. */
  icon?: React.ReactNode;
  /** Trigger variant - "solid"/"default" (primary green), "outline", or "dark". */
  variant?: "solid" | "outline" | "dark" | "default";
  /** Trigger size - matches the Button component sizing scale. */
  size?: "default" | "sm" | "lg";
  /** Override the default aria-label for the trigger. */
  ariaLabel?: string;
}

/**
 * Renders a Call trigger. On click, opens a modal listing the two
 * active phone numbers; only when the user taps one does `tel:` fire.
 */
export function CallPhoneDialog({
  label = "Call",
  className = "",
  icon,
  variant = "solid",
  size = "default",
  ariaLabel,
}: CallPhoneDialogProps) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  // Close on Escape; lock body scroll; focus trap; return focus on close.
  useEffect(() => {
    if (!open) return;

    // Save the element that had focus before opening.
    previouslyFocused.current = document.activeElement as HTMLElement;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        return;
      }
      // Focus trap: keep Tab within the dialog panel.
      if (e.key === "Tab") {
        const panel = dialogRef.current;
        if (!panel) return;
        const focusables = panel.querySelectorAll<HTMLElement>(
          'button, [href], input, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Move focus into the dialog so screen readers announce it.
    closeBtnRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      // Return focus to the trigger button.
      previouslyFocused.current?.focus();
    };
  }, [open]);

  const handlePick = useCallback((phone: string) => {
    window.location.href = telUrl(phone);
    setOpen(false);
  }, []);

  const variantClass =
    variant === "outline"
      ? "border border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-on-brand dark:border-chrome-text dark:text-chrome-text dark:hover:bg-chrome-text dark:hover:text-chrome"
      : variant === "dark"
      ? "bg-brand-primary text-on-brand hover:bg-brand-primary-dark"
      : "bg-brand-secondary text-on-brand hover:bg-brand-secondary-dark";

  const sizeClass =
    size === "lg"
      ? "h-12 px-8 text-base"
      : size === "sm"
      ? "h-8 px-3 text-xs"
      : "h-10 px-4 text-sm";

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel ?? `Call ${site.name}`}
        className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 ${variantClass} ${sizeClass} ${className}`}
      >
        {icon ?? <Phone className="h-4 w-4" />}
        {label}
      </button>

      {open && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="call-dialog-title"
          aria-describedby="call-dialog-desc"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close call dialog"
            onClick={() => setOpen(false)}
            className="absolute inset-0 h-full w-full bg-chrome/70 backdrop-blur-sm"
            tabIndex={-1}
          />

          {/* Panel */}
          <div className="relative z-10 w-full max-w-sm overflow-hidden rounded-lg bg-raised text-ink shadow-2xl max-h-[90vh] sm:max-h-[85vh]">
            <div className="flex items-center justify-between border-b border-brand-primary/20 bg-brand-primary px-5 py-4 text-chrome-text">
              <div>
                <h2 id="call-dialog-title" className="font-serif text-lg">
                  Call {site.name}
                </h2>
                <p id="call-dialog-desc" className="mt-0.5 text-xs text-chrome-text/80">
                  Choose a number to connect.
                </p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="inline-flex size-10 items-center justify-center rounded-sm border border-chrome-text/40 text-chrome-text hover:bg-chrome-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ul className="divide-y divide-brand-primary/15 overflow-y-auto">
              {site.phones.map((phone) => (
                <li key={phone}>
                  <button
                    type="button"
                    onClick={() => handlePick(phone)}
                    className="group flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-surface focus-visible:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-primary"
                    aria-label={`Call ${phone}`}
                  >
                    <span className="flex flex-col">
                      <span className="font-mono text-base font-semibold text-ink">
                        {phone}
                      </span>
                      <span className="text-xs text-ink/70">{site.name}</span>
                    </span>
                    <span className="inline-flex size-9 items-center justify-center rounded-full bg-brand-secondary text-on-brand transition-transform group-hover:scale-105">
                      <Phone className="h-4 w-4" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="border-t border-brand-primary/15 bg-surface px-5 py-3 text-center text-xs text-ink/70">
              Tap a number to open your dialer.
            </div>
          </div>
        </div>
      )}
    </>
  );
}