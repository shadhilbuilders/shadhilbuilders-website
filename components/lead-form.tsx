"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Loader2, RotateCcw } from "lucide-react";
import Link from "next/link";
import { z } from "zod";
import { submitLead, type LeadState } from "@/app/actions/lead";
import { leadSchema } from "@/lib/enquiry-schema";
import { Button } from "@/components/ui/button";
import { formatIndianCurrency } from "@/lib/currency";
import { calculateEmi } from "@/lib/emi";

// Form values use the schema's INPUT type (contactMethod/whatsappOptIn optional
// before defaults apply). The server action re-validates with the full schema.
type LeadFormValues = z.input<typeof leadSchema>;

const initialState: LeadState = { status: "idle" };

// Strip non-digits and cap length for phone/WhatsApp inputs.
function digitsOnly(value: string, max: number): string {
  return value.replace(/\D/g, "").slice(0, max);
}

/**
 * The root <form> id used when `submitMode="external"`, so a submit button
 * rendered outside the form (the enquiry dialog's pinned footer) can target it
 * with `form={LEAD_FORM_ID}`. Fixed rather than per-instance: exactly one
 * external-submit form mounts per page, and a second one would be a bug.
 */
export const LEAD_FORM_ID = "enquiry-form";

export function LeadForm({
  projectSlug,
  variant = "full",
  submitMode = "inline",
  source = "website",
  onSuccess,
  onPendingChange,
}: {
  projectSlug?: string;
  /** Field density only. `compact` renders the three required fields. */
  variant?: "full" | "compact";
  /** `external` carries the form id and suppresses the inline submit button. */
  submitMode?: "inline" | "external";
  /** Overrides the `source` field written to Sheets (default "website"). */
  source?: string;
  /** Fired once per successful submission with the enquiry id. */
  onSuccess?: (enquiryId: string) => void;
  /** Fired on both edges of the submit transition. */
  onPendingChange?: (pending: boolean) => void;
}) {
  const [state, setState] = useState<LeadState>(initialState);
  const [isPending, startTransition] = useTransition();
  const [formResetKey, setFormResetKey] = useState(0);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const formErrorRef = useRef<HTMLDivElement>(null);
  const onSuccessRef = useRef(onSuccess);
  const onPendingChangeRef = useRef(onPendingChange);
  const lastSuccessIdRef = useRef<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      whatsapp: "",
      email: "",
      requirement: "",
      message: "",
      contactMethod: "phone",
      preferredDate: "",
      preferredTime: "",
      whatsappOptIn: false,
      source,
      utmSource: "",
      utmMedium: "",
      utmCampaign: "",
      utmTerm: "",
      utmContent: "",
      company: "",
    },
  });

  const whatsappValue = watch("whatsapp");
  const showWhatsAppOptIn = (whatsappValue ?? "").trim() !== "";

  // Populate UTM fields from URL search params on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const utm = {
      utmSource: params.get("utm_source") ?? "",
      utmMedium: params.get("utm_medium") ?? "",
      utmCampaign: params.get("utm_campaign") ?? "",
      utmTerm: params.get("utm_term") ?? "",
      utmContent: params.get("utm_content") ?? "",
    };
    // Set via reset to keep controlled values defined
    reset((prev) => ({ ...prev, ...utm }));
  }, [reset]);

  // Prefill `message` with a one-line summary of the EMI calculator scenario
  // the lead was just looking at, when the CTA carried emi_* query params.
  // Reuses the same window.location.search pattern as the UTM effect above
  // (deliberately not useSearchParams() - see components/emi-calculator.tsx
  // for why).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const emiPrice = params.get("emi_price");
    const emiDown = params.get("emi_down");
    const emiRate = params.get("emi_rate");
    const emiTenure = params.get("emi_tenure");
    if (!emiPrice || !emiDown || !emiRate || !emiTenure) return;

    const price = Number(emiPrice);
    const downPaymentPercent = Number(emiDown);
    const annualRatePercent = Number(emiRate);
    const tenureYears = Number(emiTenure);
    if (
      !Number.isFinite(price) ||
      !Number.isFinite(downPaymentPercent) ||
      !Number.isFinite(annualRatePercent) ||
      !Number.isFinite(tenureYears) ||
      tenureYears < 1 ||
      price <= 0
    ) {
      return;
    }

    const principal = Math.max(1, price * (1 - downPaymentPercent / 100));
    const { monthlyEmi } = calculateEmi({ principal, annualRatePercent, tenureYears });

    const summary =
      `Interested in a ${formatIndianCurrency(price)} villa, ~${downPaymentPercent}% down, ` +
      `~${annualRatePercent}% rate, ${tenureYears}yr - est. EMI ${formatIndianCurrency(monthlyEmi)}/mo.`;
    // Defensive cap - message schema max is 2000 chars, this is nowhere
    // close but guards against unexpected inputs producing a huge string.
    reset((prev) => ({ ...prev, message: summary.slice(0, 2000) }));
  }, [reset]);

  // Focus management: move focus to success panel heading on success
  useEffect(() => {
    if (state.status === "success" && state.enquiryId !== "ENQ-FAKE") {
      const timer = setTimeout(() => {
        successHeadingRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [state.status, state.enquiryId]);

  // Keep the callbacks current without putting them in a dependency array.
  // With an inline arrow from the caller, a dependency would re-run the effects
  // below on every parent render.
  useEffect(() => {
    onSuccessRef.current = onSuccess;
    onPendingChangeRef.current = onPendingChange;
  });

  // Report the transition edges so an externally rendered submit can show its
  // pending state and the dialog can refuse to close mid-request.
  useEffect(() => {
    onPendingChangeRef.current?.(isPending);
  }, [isPending]);

  // Fire onSuccess exactly once per enquiry id.
  useEffect(() => {
    if (state.status !== "success") return;
    const id = state.enquiryId;
    if (!id || id === "ENQ-FAKE") return;
    if (lastSuccessIdRef.current === id) return;
    lastSuccessIdRef.current = id;
    onSuccessRef.current?.(id);
  }, [state.status, state.enquiryId]);

  // A server-side failure renders its callout above the fields. In a scrolling
  // panel that can land off-screen, leaving a dead button and no reason.
  useEffect(() => {
    if (state.status !== "error") return;
    formErrorRef.current?.scrollIntoView({ block: "nearest" });
  }, [state.status]);

  function onSubmit(data: LeadFormValues) {
    // Build FormData for the server action
    const formData = new FormData();
    formData.set("fullName", data.fullName);
    formData.set("phone", data.phone);
    formData.set("whatsapp", data.whatsapp ?? "");
    formData.set("email", data.email ?? "");
    formData.set("requirement", data.requirement);
    formData.set("message", data.message ?? "");
    formData.set("contactMethod", data.contactMethod ?? "phone");
    formData.set("preferredDate", data.preferredDate ?? "");
    formData.set("preferredTime", data.preferredTime ?? "");
    formData.set("whatsappOptIn", data.whatsappOptIn ? "on" : "");
    formData.set("source", data.source ?? "website");
    formData.set("utmSource", data.utmSource ?? "");
    formData.set("utmMedium", data.utmMedium ?? "");
    formData.set("utmCampaign", data.utmCampaign ?? "");
    formData.set("utmTerm", data.utmTerm ?? "");
    formData.set("utmContent", data.utmContent ?? "");
    formData.set("company", data.company ?? "");
    // T-ORG (2026-09-12): carry the project the form is embedded in (the
    // project detail page passes it). The server action threads it through
    // to the CRM leads mirror so landing leads target the right project.
    formData.set("projectSlug", projectSlug ?? "");

    startTransition(async () => {
      const result = await submitLead(state, formData);
      setState(result);
    });
  }

  function handleSendAnother() {
    reset();
    setState(initialState);
    setFormResetKey((k) => k + 1);
    setTimeout(() => {
      formRef.current?.querySelector("input")?.focus();
    }, 50);
  }

  const isSuccess = state.status === "success";
  const showWhatsAppNote = isSuccess && state.customerWhatsAppStatus === "sent";

  return (
    <>
      <AnimatePresence mode="wait">
        {isSuccess ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
            role="status"
            aria-live="polite"
          >
            <div className="rounded-lg border border-brand-primary/30 bg-brand-primary/10 p-6 text-ink dark:border-chrome-text/20 dark:bg-chrome-soft/30 dark:text-chrome-text">
              <div className="flex flex-col items-center text-center gap-3">
                <CheckCircle2 className="h-12 w-12 text-brand-secondary" aria-hidden="true" />
                <h3
                  ref={successHeadingRef}
                  tabIndex={-1}
                  className="font-serif text-2xl font-semibold text-ink dark:text-chrome-text"
                >
                  {state.message?.split(",")[0]?.replace("Thank you", "Thank you,") ?? "Thank you!"}
                </h3>
                <p className="text-sm text-ink/80 dark:text-chrome-text/80">
                  {state.message?.split(",")[1]?.trim() ?? "Your enquiry has been submitted successfully. Our sales representative will contact you shortly."}
                </p>
                {state.enquiryId && state.enquiryId !== "ENQ-FAKE" && (
                  <p className="text-xs text-ink/60 dark:text-chrome-text/60">
                    Your enquiry ID: <span className="font-mono font-semibold">{state.enquiryId}</span>
                  </p>
                )}
                {state.enquiryId && state.enquiryId !== "ENQ-FAKE" && (
                  <p className="text-xs text-ink/70 dark:text-chrome-text/70">
                    How was your experience?{" "}
                    <Link
                      href="/feedback"
                      className="underline underline-offset-2 hover:text-brand-primary dark:hover:text-brand-secondary"
                    >
                      Leave feedback
                    </Link>
                  </p>
                )}
                {showWhatsAppNote && (
                  <p className="text-xs text-brand-secondary dark:text-brand-secondary-light">
                    We&apos;ve also sent a confirmation to your WhatsApp.
                  </p>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={handleSendAnother}
                  className="mt-2 w-full sm:w-auto"
                >
                  <RotateCcw className="h-4 w-4" />
                  Send another enquiry
                </Button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key={`form-${formResetKey}`}
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            ref={formRef}
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            id={submitMode === "external" ? LEAD_FORM_ID : undefined}
            className="space-y-4"
            aria-describedby={state.status === "error" ? "form-error" : undefined}
          >
            {/* Honeypot field - visually hidden, never visible to real users */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                left: "-9999px",
                width: "1px",
                height: "1px",
                overflow: "hidden",
              }}
            >
              <label htmlFor="company">Company (do not fill)</label>
              <input
                type="text"
                id="company"
                tabIndex={-1}
                autoComplete="off"
                {...register("company")}
              />
            </div>

            <Field
              label="Full Name"
              error={errors.fullName?.message}
              required
              autoComplete="name"
              placeholder="Your full name"
              register={register("fullName")}
            />

            <Field
              label="Phone Number"
              type="tel"
              error={errors.phone?.message}
              required
              autoComplete="tel"
              placeholder="9876543210"
              register={register("phone")}
              onInput={(e) => {
                const el = e.currentTarget;
                el.value = digitsOnly(el.value, 12);
              }}
            />

            {variant === "full" && (
              <>
                <div>
                  <Field
                    label="WhatsApp Number"
                    type="tel"
                    error={errors.whatsapp?.message}
                    autoComplete="tel"
                    placeholder="9876543210"
                    register={register("whatsapp")}
                    onInput={(e) => {
                      const el = e.currentTarget;
                      el.value = digitsOnly(el.value, 12);
                    }}
                  />
                  {showWhatsAppOptIn && (
                    <div className="mt-3">
                      <label className="flex items-start gap-2 text-sm text-ink dark:text-chrome-text cursor-pointer">
                        <input
                          type="checkbox"
                          className="mt-0.5 h-4 w-4 rounded-sm border-brand-primary/30 accent-brand-secondary dark:border-brand-secondary"
                          {...register("whatsappOptIn")}
                        />
                        <span>
                          I&apos;d like to receive updates and confirmation via WhatsApp
                        </span>
                      </label>
                    </div>
                  )}
                </div>

                <Field
                  label="Email"
                  type="email"
                  error={errors.email?.message}
                  autoComplete="email"
                  placeholder="you@example.com"
                  register={register("email")}
                />
              </>
            )}

            <div>
              <label htmlFor="requirement" className="mb-1 block text-sm font-medium text-ink">
                Requirement <span className="text-red-500">*</span>
              </label>
              <select
                id="requirement"
                aria-invalid={!!errors.requirement}
                aria-describedby={errors.requirement ? "requirement-error" : undefined}
                className="w-full rounded-sm border border-brand-primary/30 bg-raised px-3 py-2 text-sm text-ink focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary dark:border-chrome-text/20 dark:placeholder:text-chrome-text/40 dark:focus:border-brand-secondary dark:focus:ring-brand-secondary"
                {...register("requirement")}
              >
                <option value="">Select requirement</option>
                <option value="site-visit">Schedule a site visit</option>
                <option value="pricing">Price details</option>
                <option value="brochure">Brochure / floor plans</option>
                <option value="other">Other</option>
              </select>
              {errors.requirement && (
                <p id="requirement-error" className="mt-1 text-sm text-red-600 dark:text-red-400" role="alert">
                  {errors.requirement.message}
                </p>
              )}
            </div>

            {variant === "full" && (
              <>
                <Field
                  label="Message"
                  type="textarea"
                  error={errors.message?.message}
                  placeholder="Tell us about your requirements..."
                  register={register("message")}
                />

                <fieldset>
                  <legend className="mb-1 block text-sm font-medium text-ink">
                    Preferred contact method
                  </legend>
                  <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4 text-sm text-ink">
                    <label className="flex cursor-pointer items-center gap-2">
                      <input type="radio" value="phone" className="h-4 w-4 cursor-pointer accent-brand-secondary" {...register("contactMethod")} />
                      Phone
                    </label>
                    <label className="flex cursor-pointer items-center gap-2">
                      <input type="radio" value="whatsapp" className="h-4 w-4 cursor-pointer accent-brand-secondary" {...register("contactMethod")} />
                      WhatsApp
                    </label>
                    <label className="flex cursor-pointer items-center gap-2">
                      <input type="radio" value="email" className="h-4 w-4 cursor-pointer accent-brand-secondary" {...register("contactMethod")} />
                      Email
                    </label>
                  </div>
                </fieldset>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="Preferred date" type="date" register={register("preferredDate")} />
                  <Field label="Preferred time" type="time" register={register("preferredTime")} />
                </div>
              </>
            )}

            {state.status === "error" && (
              <div
                ref={formErrorRef}
                id="form-error"
                role="alert"
                aria-live="assertive"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400"
              >
                {state.message ?? "Something went wrong."}
              </div>
            )}

            {submitMode === "inline" && (
              <Button
                type="submit"
                disabled={isPending}
                className="w-full"
                size="lg"
                aria-busy={isPending}
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Enquiry"
                )}
              </Button>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </>
  );
}

// ---------------------------------------------------------------------------
// Field component (reusable input/textarea with label + error)
// ---------------------------------------------------------------------------

function Field({
  label,
  type = "text",
  required,
  placeholder,
  error,
  autoComplete,
  register,
  onInput,
}: {
  label: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  error?: string;
  autoComplete?: string;
  register: UseFormRegisterReturn;
  onInput?: (e: React.FormEvent<HTMLInputElement>) => void;
}) {
  const inputClass =
    "w-full rounded-sm border border-brand-primary/30 bg-raised px-3 py-2 text-sm text-ink placeholder:text-ink/40 focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary dark:border-chrome-text/20 dark:placeholder:text-chrome-text/40 dark:focus:border-brand-secondary dark:focus:ring-brand-secondary";

  const errorId = error ? `${label.toLowerCase().replace(/\s+/g, "-")}-error` : undefined;

  return (
    <div>
      <label htmlFor={register.name} className="mb-1 block text-sm font-medium text-ink">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {type === "textarea" ? (
        <textarea
          id={register.name}
          rows={4}
          placeholder={placeholder}
          className={inputClass}
          aria-invalid={!!error}
          aria-describedby={errorId}
          {...register}
        />
      ) : (
        <input
          id={register.name}
          type={type}
          placeholder={placeholder}
          className={inputClass}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          aria-describedby={errorId}
          onInput={onInput}
          {...register}
        />
      )}
      {error && (
        <p id={errorId} className="mt-1 text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}