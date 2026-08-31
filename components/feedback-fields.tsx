"use client";

import { Star } from "lucide-react";
import type { UseFormRegister, FieldErrors } from "react-hook-form";
import type { z } from "zod";
import type { feedbackSchema } from "@/lib/feedback-schema";

type FeedbackFormValues = z.input<typeof feedbackSchema>;

export const feedbackInputClass =
  "w-full rounded-sm border border-ink/20 bg-raised px-3 py-2.5 text-base text-ink placeholder:text-ink/40 focus:border-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-primary dark:border-chrome-text/30 dark:bg-chrome-soft/20 dark:text-chrome-text dark:placeholder:text-chrome-text/40 dark:focus:border-brand-secondary dark:focus:ring-brand-secondary";

export function FeedbackFields({
  register,
  errors,
  rating,
  hoveredRating,
  setHoveredRating,
  selectRating,
  onStarKeyDown,
  turnstileSiteKey,
}: {
  register: UseFormRegister<FeedbackFormValues>;
  errors: FieldErrors<FeedbackFormValues>;
  rating: number;
  hoveredRating: number;
  setHoveredRating: (n: number) => void;
  selectRating: (n: number) => void;
  onStarKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>, n: number) => void;
  turnstileSiteKey?: string;
}) {
  return (
    <>
      {/* Honeypot - visually hidden, never visible to real users */}
      <div
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", overflow: "hidden" }}
      >
        <label htmlFor="website">Website (do not fill)</label>
        <input type="text" id="website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      {/* Turnstile invisible widget (mounted only when the site key exists) */}
      {turnstileSiteKey ? (
        <div className="cf-turnstile" data-sitekey={turnstileSiteKey} data-theme="auto" />
      ) : null}

      <fieldset className="text-center">
        <legend className="text-sm text-ink dark:text-chrome-text">
          How was your experience with Shadhil Builders?
        </legend>
        <div className="mt-2 flex justify-center gap-1" role="radiogroup" aria-label="Your rating">
          {[1, 2, 3, 4, 5].map((n) => {
            const active = n <= (hoveredRating || rating);
            return (
              <button
                key={n}
                id={`fb-star-${n}`}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} star${n > 1 ? "s" : ""}`}
                onMouseEnter={() => setHoveredRating(n)}
                onMouseLeave={() => setHoveredRating(0)}
                onClick={() => selectRating(n)}
                onKeyDown={(e) => onStarKeyDown(e, n)}
                className="rounded p-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary dark:focus-visible:ring-brand-secondary"
              >
                <Star
                  aria-hidden="true"
                  className={`h-8 w-8 sm:h-9 sm:w-9 ${
                    active ? "fill-brand-secondary text-brand-secondary" : "text-ink/30 dark:text-chrome-text/30"
                  }`}
                />
              </button>
            );
          })}
        </div>
        {errors.rating?.message ? (
          <p className="mt-2 text-sm text-red-600 dark:text-red-400">{errors.rating.message}</p>
        ) : null}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="fb-name" className="mb-1.5 block text-sm font-medium text-ink dark:text-chrome-text">
            Name <span className="font-normal text-ink/50">(optional)</span>
          </label>
          <input
            id="fb-name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            className={feedbackInputClass}
            {...register("name")}
          />
          {errors.name?.message ? (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.name.message}</p>
          ) : null}
        </div>
        <div>
          <label htmlFor="fb-phone" className="mb-1.5 block text-sm font-medium text-ink dark:text-chrome-text">
            Phone <span className="font-normal text-ink/50">(optional)</span>
          </label>
          <input
            id="fb-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="9876543210"
            className={feedbackInputClass}
            {...register("phone")}
            onInput={(e) => {
              e.currentTarget.value = e.currentTarget.value.replace(/\D/g, "").slice(0, 12);
            }}
          />
          {errors.phone?.message ? (
            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.phone.message}</p>
          ) : null}
        </div>
      </div>

      <div>
        <label htmlFor="fb-project" className="mb-1.5 block text-sm font-medium text-ink dark:text-chrome-text">
          Project visited <span className="font-normal text-ink/50">(optional)</span>
        </label>
        <select id="fb-project" className={feedbackInputClass} {...register("project")}>
          <option value="">Select a project</option>
          <option value="shadhil-metro-heights">Shadhil Metro Heights</option>
        </select>
      </div>

      <div>
        <label htmlFor="fb-message" className="mb-1.5 block text-sm font-medium text-ink dark:text-chrome-text">
          Anything you&apos;d like to share? <span className="font-normal text-ink/50">(optional)</span>
        </label>
        <textarea
          id="fb-message"
          rows={4}
          className={feedbackInputClass}
          placeholder="Site visit, call experience, anything else"
          {...register("message")}
        />
        {errors.message?.message ? (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.message.message}</p>
        ) : null}
      </div>
    </>
  );
}