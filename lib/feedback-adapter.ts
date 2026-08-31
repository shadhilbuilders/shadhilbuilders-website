import path from "path";
import { promises as fs } from "fs";
import type { FeedbackPayload, FeedbackResult, FeedbackRow } from "@/lib/feedback-types";
import { generateFeedbackId } from "@/lib/enquiry-id";

/**
 * FeedbackAdapter interface (swappable backend), mirroring LeadAdapter.
 * Feedback has no WhatsApp or webhook side effects - the stored row is the
 * record.
 */
export interface FeedbackAdapter {
  submit(input: FeedbackPayload): Promise<FeedbackResult>;
}

// ---------------------------------------------------------------------------
// Dev adapter: append to a local JSONL file (no external deps)
// ---------------------------------------------------------------------------

export const localFeedbackAdapter: FeedbackAdapter = {
  async submit(input: FeedbackPayload): Promise<FeedbackResult> {
    try {
      const feedbackId = generateFeedbackId();
      const dir = path.join(process.cwd(), ".data");
      await fs.mkdir(dir, { recursive: true });
      const line = JSON.stringify({
        ...input,
        feedbackId,
        receivedAt: new Date().toISOString(),
      });
      await fs.appendFile(path.join(dir, "feedback.jsonl"), line + "\n", "utf8");
      return { ok: true, feedbackId };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to save feedback",
      };
    }
  },
};

// ---------------------------------------------------------------------------
// Supabase adapter: service-role insert into public.feedback
// (RLS enabled, zero public policies - service_role is the only writer)
// ---------------------------------------------------------------------------

export const supabaseFeedbackAdapter: FeedbackAdapter = {
  async submit(input: FeedbackPayload): Promise<FeedbackResult> {
    const { getSupabaseServerClient } = await import("@/lib/supabase-server");
    const feedbackId = generateFeedbackId();
    const row: FeedbackRow = {
      feedbackId,
      submittedAt: new Date().toISOString(),
      name: input.name || undefined,
      phone: input.phone || undefined,
      rating: input.rating,
      project: input.project || undefined,
      message: input.message || undefined,
      page: input.page || undefined,
      status: "new",
    };
    try {
      const supabase = getSupabaseServerClient();
      const { error } = await supabase
        .from("feedback")
        .insert({
          feedback_id: row.feedbackId,
          submitted_at: row.submittedAt,
          name: row.name ?? null,
          phone: row.phone ?? null,
          rating: row.rating,
          project: row.project ?? null,
          message: row.message ?? null,
          page: row.page ?? null,
          user_agent: null,
          status: row.status,
        })
        .select("feedback_id")
        .single();
      if (error) {
        console.error(`[${feedbackId}] Supabase feedback insert failed:`, error.message);
        return { ok: false, error: "Failed to save feedback" };
      }
      return { ok: true, feedbackId };
    } catch (err) {
      console.error(
        `[${feedbackId}] Supabase feedback save failed:`,
        err instanceof Error ? err.message : err
      );
      return { ok: false, error: "Failed to save feedback" };
    }
  },
};

// ---------------------------------------------------------------------------
// Adapter selection - config-gated per review decision D3:
//   env present            -> Supabase adapter
//   env absent + dev/test  -> local JSONL adapter (real local dev convenience)
//   env absent + prod      -> THROW (getSupabaseServerClient throws; the action
//                             converts it to an honest UI error - never a fake
//                             success screen)
// ---------------------------------------------------------------------------

export function getFeedbackAdapter(): FeedbackAdapter {
  const hasSupabaseConfig =
    !!process.env.SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (hasSupabaseConfig) {
    return supabaseFeedbackAdapter;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("Feedback storage not configured (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)");
  }
  return localFeedbackAdapter;
}