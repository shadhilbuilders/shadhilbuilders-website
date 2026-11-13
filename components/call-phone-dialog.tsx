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
 * Renders a Call trigger. On click, opens a native <dialog> modal listing the two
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
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const hasOpenedRef = useRef(false);

  // Open/close the native dialog
  const handleOpen = useCallback(() => {
    hasOpenedRef.current = true;
    dialogRef.current?.showModal();
    setOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    dialogRef.current?.close();
    setOpen(false);
  }, []);

  const handlePick = useCallback((phone: string) => {
    window.location.href = telUrl(phone);
    handleClose();
  }, []);

  // Close on backdrop click (native dialog fires 'click' on dialog when clicking ::backdrop)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onClick = (e: MouseEvent) => {
      if (e.target === dialog) {
        handleClose();
      }
    };
    dialog.addEventListener("click", onClick);
    return () => dialog.removeEventListener("click", onClick);
  }, [handleClose]);

  // Focus the close button when dialog opens
  useEffect(() => {
    if (open) {
      closeBtnRef.current?.focus();
    }
  }, [open]);

  // Return focus to trigger when dialog closes (only after it has been opened)
  useEffect(() => {
    if (!open && hasOpenedRef.current) {
      triggerRef.current?.focus();
    }
  }, [open]);

  const variantClass =
    variant === "outline"
      ? "border border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-on-brand dark:border-brand-secondary dark:text-brand-secondary dark:hover:bg-brand-secondary dark:hover:text-on-brand-secondary"
      : variant === "dark"
      ? "bg-brand-primary text-on-brand hover:bg-brand-primary-dark dark:bg-brand-secondary dark:text-on-brand-secondary dark:hover:bg-brand-secondary-dark"
      : "bg-brand-secondary text-on-brand-secondary hover:bg-brand-secondary-dark";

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
        onClick={handleOpen}
        aria-haspopup="dialog"
        aria-expanded={open}
        // The visible label must stay inside the accessible name, or a screen
        // reader user hearing "Open call dialog" cannot match it to the "Call
        // Now" they can see. Lighthouse flags that mismatch explicitly.
        aria-label={ariaLabel ?? `${label} - choose a number`}
        autoFocus={false}
        className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 dark:focus-visible:ring-brand-secondary ${variantClass} ${sizeClass} ${className}`}
      >
        {icon ?? <Phone className="h-4 w-4" />}
        {label}
      </button>

      <dialog
        ref={dialogRef}
        className="call-dialog"
        aria-labelledby="call-dialog-title"
        aria-describedby="call-dialog-desc"
      >
        {/* Panel */}
        <div className="relative z-10 w-full max-w-sm overflow-hidden bg-raised text-ink shadow-2xl">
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
              onClick={handleClose}
              aria-label="Close"
              className="inline-flex size-10 items-center justify-center rounded-sm border border-chrome-text/40 text-chrome-text hover:bg-chrome-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <ul className="divide-y divide-brand-primary/15 overflow-y-auto dark:divide-chrome-text/15">
            {site.phones.map((phone) => (
              <li key={phone}>
                <button
                  type="button"
                  onClick={() => handlePick(phone)}
                  className="group flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-surface focus-visible:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-primary dark:focus-visible:ring-brand-secondary"
                  aria-label={`Call ${phone}`}
                >
                  <span className="flex flex-col">
                    <span className="font-mono text-base font-semibold text-ink">
                      {phone}
                    </span>
                    <span className="text-xs text-ink/70">{site.name}</span>
                  </span>
                  <span className="inline-flex size-9 items-center justify-center rounded-full bg-brand-secondary text-on-brand-secondary transition-transform group-hover:scale-105">
                    <Phone className="h-4 w-4" />
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className="border-t border-brand-primary/15 bg-surface px-5 py-3 text-center text-xs text-ink/70 dark:border-t-chrome-text/15">
            Tap a number to open your dialer.
          </div>
        </div>
      </dialog>

      <style jsx>{`
        .call-dialog {
          border: none;
          border-radius: 0.75rem;
          box-shadow: none;
          padding: 0;
          max-width: 100vw;
          max-height: 100dvh;
          margin: auto;
        }
        .call-dialog::backdrop {
          background-color: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
        }
      `}</style>
    </>
  );
}