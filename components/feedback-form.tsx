"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2, RotateCcw } from "lucide-react";
import type { z } from "zod";
import { submitFeedback, type FeedbackState } from "@/app/actions/feedback";
import { feedbackSchema } from "@/lib/feedback-schema";
import { track } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { FeedbackFields } from "@/components/feedback-fields";

type FeedbackFormValues = z.input<typeof feedbackSchema>;

const initialState: FeedbackState = { status: "idle" };

export function FeedbackForm() {
  const [state, setState] = useState<FeedbackState>(initialState);
  const [isPending, startTransition] = useTransition();
  const [formResetKey, setFormResetKey] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);
  const startedRef = useRef(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      name: "",
      phone: "",
      rating: 0,
      project: "",
      message: "",
      page: "",
      website: "",
    },
  });

  const rating = Number(watch("rating") ?? 0);

  useEffect(() => {
    setValue("page", window.location.pathname);
  }, [setValue]);

  useEffect(() => {
    if (state.status === "success" && state.feedbackId !== "FB-FAKE") {
      const timer = setTimeout(() => successHeadingRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [state]);

  function selectRating(n: number) {
    setValue("rating", n, { shouldValidate: true });
    if (!startedRef.current) {
      startedRef.current = true;
      track("feedback_started");
    }
  }

  function handleSendAnother() {
    startedRef.current = false;
    reset();
    setState(initialState);
    setFormResetKey((k) => k + 1);
  }

  function onStarKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, n: number) {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = Math.min(5, n + 1);
      selectRating(next);
      document.getElementById(`fb-star-${next}`)?.focus();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      const prev = Math.max(1, n - 1);
      selectRating(prev);
      document.getElementById(`fb-star-${prev}`)?.focus();
    }
  }

  function onValid(data: FeedbackFormValues) {
    const formData = new FormData();
    formData.set("name", data.name ?? "");
    formData.set("phone", data.phone ?? "");
    formData.set("rating", String(data.rating ?? 0));
    formData.set("project", data.project ?? "");
    formData.set("message", data.message ?? "");
    formData.set("page", data.page ?? "");
    formData.set("website", data.website ?? "");
    const turnstileInput = document.querySelector<HTMLInputElement>(
      'input[name="cf-turnstile-response"]'
    );
    formData.set("cf-turnstile-response", turnstileInput?.value ?? "");

    startTransition(async () => {
      const result = await submitFeedback(state, formData);
      setState(result);
      if (result.status === "success") {
        track("feedback_submitted", { rating: Number(data.rating) || undefined });
      } else {
        track("feedback_failed");
      }
    });
  }

  const isSuccess = state.status === "success";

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
            className="rounded-lg border border-brand-primary/30 bg-brand-primary/10 p-6 text-center dark:border-chrome-text/20 dark:bg-chrome-soft/30"
            role="status"
            aria-live="polite"
          >
            <div className="flex flex-col items-center gap-3">
              <CheckCircle2 className="h-12 w-12 text-brand-secondary" aria-hidden="true" />
              <h3
                ref={successHeadingRef}
                tabIndex={-1}
                className="font-serif text-2xl font-semibold text-ink outline-none dark:text-chrome-text"
              >
                Thank you!
              </h3>
              <p className="text-sm text-ink/80 dark:text-chrome-text/80">{state.message}</p>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handleSendAnother}
                className="mt-2 w-full sm:w-auto"
              >
                <RotateCcw className="h-4 w-4" />
                Submit more feedback
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key={`form-${formResetKey}`}
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleSubmit(onValid)}
            noValidate
            className="space-y-4"
            aria-describedby={state.status === "error" ? "fb-form-error" : undefined}
          >
            <FeedbackFields
              register={register}
              errors={errors}
              rating={rating}
              hoveredRating={hoveredRating}
              setHoveredRating={setHoveredRating}
              selectRating={selectRating}
              onStarKeyDown={onStarKeyDown}
            />
            {state.status === "error" && state.message ? (
              <div
                id="fb-form-error"
                role="alert"
                aria-live="assertive"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-400"
              >
                {state.message}
              </div>
            ) : null}
            <Button type="submit" className="w-full sm:w-auto" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending…
                </>
              ) : (
                "Send Feedback"
              )}
            </Button>
          </motion.form>
        )}
      </AnimatePresence>
    </>
  );
}
