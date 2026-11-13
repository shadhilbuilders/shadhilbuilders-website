"use server";

import { feedbackSchema } from "@/lib/feedback-schema";
import { getFeedbackAdapter } from "@/lib/feedback-adapter";
import { checkFeedbackRateLimit } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";
import { normalizePhone } from "@/lib/enquiry-schema";

export type FeedbackState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string>;
  feedbackId?: string;
};

export async function submitFeedback(
  _prev: FeedbackState,
  formData: FormData
): Promise<FeedbackState> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    // Missing/blank -> 0 = "none picked"; schema min(1) yields the friendly message.
    rating: Number.isFinite(Number(formData.get("rating")))
      ? Number(formData.get("rating"))
      : 0,
    project: String(formData.get("project") ?? ""),
    message: String(formData.get("message") ?? ""),
    page: String(formData.get("page") ?? ""),
    // Honeypot field - real users never fill this
    website: String(formData.get("website") ?? ""),
  };

  // --- 1. Honeypot: silent fake success, save nothing, guards not called ---
  if (raw.website.trim() !== "") {
    console.warn("[honeypot] Bot detected on feedback form.");
    return {
      status: "success",
      message: "Thank you for your feedback!",
      feedbackId: "FB-FAKE",
    };
  }

  // --- 2. Schema validation ---
  const parsed = feedbackSchema.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as string;
      if (!errors[key]) errors[key] = issue.message;
    }
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      errors,
    };
  }

  // --- 3. Phone normalization (D6: shared with enquiries) ---
  if (parsed.data.phone && parsed.data.phone.trim() !== "") {
    try {
      parsed.data.phone = normalizePhone(parsed.data.phone);
    } catch {
      return {
        status: "error",
        message: "Please fix the highlighted fields.",
        errors: { phone: "Please enter a valid phone number" },
      };
    }
  }

  // --- 4. Rate limit + 5. Turnstile (server-side) ---
  const { headers } = await import("next/headers");
  const h = await headers();
  const { ipFromHeaders } = await import("@/lib/rate-limit");
  const realIp = ipFromHeaders(h);

  const limit = await checkFeedbackRateLimit(realIp);
  if (!limit.ok) {
    return {
      status: "error",
      message:
        "You've sent several feedback attempts recently. Please try again a bit later.",
    };
  }

  const turnstileToken = String(formData.get("cf-turnstile-response") ?? "");
  const turnstile = await verifyTurnstile(turnstileToken);
  if (!turnstile.ok) {
    // Never reveal WHICH guard fired; same copy class as the rate limiter.
    return {
      status: "error",
      message: "We couldn't verify your submission. Please try again.",
    };
  }

  // --- 6. Persist (D3: prod without config throws -> honest error here) ---
  try {
    const adapter = getFeedbackAdapter();
    const result = await adapter.submit(parsed.data);
    if (!result.ok) {
      return {
        status: "error",
        message: "We couldn't save your feedback. Please try again.",
      };
    } else {
      console.log(`[${result.feedbackId}] Feedback saved successfully`);
    }
    const firstName = (parsed.data.name ?? "").trim().split(/\s+/)[0] ?? "";
    const message = firstName
      ? `Thank you, ${firstName}! Your feedback helps us build better.`
      : "Thank you! Your feedback has been submitted.";
    return { status: "success", message, feedbackId: result.feedbackId };
  } catch (err) {
    console.error(
      "[feedback] save failed:",
      err instanceof Error ? err.message : err
    );
    return {
      status: "error",
      message:
        "We couldn't save your feedback. Please try again later or email us directly.",
    };
  }
}