"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { submitLead, type LeadState } from "@/app/actions/lead";
import { Button } from "@/components/ui/button";

const initialState: LeadState = { status: "idle" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full" size="lg">
      {pending ? "Submitting..." : "Submit Enquiry"}
    </Button>
  );
}

export function LeadForm() {
  const [state, formAction] = useActionState(submitLead, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <Field label="Full Name" name="name" required error={state.errors?.name} placeholder="Your full name" />
      <Field label="Phone Number" name="phone" type="tel" required error={state.errors?.phone} placeholder="+91 98765 43210" />
      <Field label="WhatsApp Number" name="whatsapp" type="tel" placeholder="+91 98765 43210" />
      <Field label="Email" name="email" type="email" error={state.errors?.email} placeholder="you@example.com" />

      <div>
        <label htmlFor="requirement" className="mb-1 block text-sm font-medium text-ink">
          Requirement
        </label>
        <select
          id="requirement"
          name="requirement"
          className="w-full rounded-sm border border-brand-primary/30 bg-raised px-3 py-2 text-sm text-ink focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary"
        >
          <option value="">Select requirement</option>
          <option value="site-visit">Schedule a site visit</option>
          <option value="pricing">Price details</option>
          <option value="brochure">Brochure / floor plans</option>
          <option value="other">Other</option>
        </select>
      </div>

      <Field label="Message" name="message" type="textarea" placeholder="Tell us about your requirements..." />

      <div>
        <label className="mb-1 block text-sm font-medium text-ink">Preferred contact method</label>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4 text-sm text-ink">
          <label className="flex items-center gap-2"><input type="radio" name="contactMethod" value="phone" defaultChecked /> Phone</label>
          <label className="flex items-center gap-2"><input type="radio" name="contactMethod" value="whatsapp" /> WhatsApp</label>
          <label className="flex items-center gap-2"><input type="radio" name="contactMethod" value="email" /> Email</label>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Preferred date" name="preferredDate" type="date" />
        <Field label="Preferred time" name="preferredTime" type="time" />
      </div>

      {state.status === "error" && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {state.message ?? "Something went wrong."}
        </p>
      )}
      {state.status === "success" && (
        <p className="rounded-lg border border-brand-primary/30 bg-brand-primary/10 p-3 text-sm text-ink">
          {state.message}
        </p>
      )}

      <SubmitButton />
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  placeholder,
  error,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  error?: string;
}) {
  const inputClass =
    "w-full rounded-sm border border-brand-primary/30 bg-raised px-3 py-2 text-sm text-ink placeholder:text-ink/40 focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary dark:border-chrome-text/20 dark:placeholder:text-chrome-text/40 dark:focus:border-brand-secondary dark:focus:ring-brand-secondary";
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium text-ink">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {type === "textarea" ? (
        <textarea id={name} name={name} rows={4} required={required} placeholder={placeholder} className={inputClass} />
      ) : (
        <input id={name} name={name} type={type} required={required} placeholder={placeholder} className={inputClass} />
      )}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
