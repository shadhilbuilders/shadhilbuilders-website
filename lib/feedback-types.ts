import type { FeedbackData } from "@/lib/feedback-schema";

/** Validated feedback (post-Zod). */
export type FeedbackPayload = FeedbackData;

/** One row of feedback as stored in the CRM `Feedback` table. Mirrors the
 *  landing form payload (columns 1:1, minus the CRM-assigned id). */
export interface FeedbackRow {
  feedbackId: string;
  submittedAt: string; // ISO string
  name?: string;
  phone?: string;
  rating: number;
  project?: string;
  message?: string;
  page?: string;
  userAgent?: string;
  status: "new" | "reviewed" | "archived";
}

/** Result returned by a FeedbackAdapter. */
export interface FeedbackResult {
  ok: boolean;
  feedbackId?: string;
  error?: string;
}