import type { FeedbackData } from "@/lib/feedback-schema";

/** Validated feedback (post-Zod). */
export type FeedbackPayload = FeedbackData;

/** One row in the Supabase `feedback` table (columns 1:1, minus uuid id). */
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