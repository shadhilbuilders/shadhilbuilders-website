import { promises as fs } from "fs";
import path from "path";
import type { FeedbackPayload, FeedbackResult } from "@/lib/feedback-types";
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
// CRM adapter: POST to the Shadhil CRM public feedback endpoint.
// ---------------------------------------------------------------------------
// The CRM owns customer feedback (migrated from Supabase). POSTs to
// POST /api/public/feedback with the CRM public API key in `x-api-key`; the
// CRM captures ipAddress + userAgent server-side. The endpoint is served by
// the CRM backend at CRM_PUBLIC_URL; the shared key (CRM_PUBLIC_API_KEY,
// the CRM's PUBLIC_API_KEY) is a secret (NEVER expose it with a NEXT_PUBLIC_
// prefix).

export const crmFeedbackAdapter: FeedbackAdapter = {
  async submit(input: FeedbackPayload): Promise<FeedbackResult> {
    const url = process.env.CRM_PUBLIC_URL;
    const apiKey = process.env.CRM_PUBLIC_API_KEY;
    if (!url || !apiKey) {
      return {
        ok: false,
        error: "CRM feedback is not configured (CRM_PUBLIC_URL, CRM_PUBLIC_API_KEY)",
      };
    }
    const feedbackId = generateFeedbackId();
    try {
      const response = await fetch(`${url.replace(/\/$/, "")}/api/public/feedback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
        },
        body: JSON.stringify({
          name: input.name ?? "",
          phone: input.phone ?? "",
          rating: input.rating,
          project: input.project ?? "",
          message: input.message ?? "",
          page: input.page ?? "",
        }),
      });
      if (!response.ok) {
        console.error(
          `[${feedbackId}] CRM feedback insert failed: HTTP ${response.status}`,
          (await response.text().catch(() => "")).slice(0, 300)
        );
        return { ok: false, error: "Failed to save feedback" };
      }
      const body = (await response.json().catch(() => null)) as {
        id?: string;
      } | null;
      return { ok: true, feedbackId: body?.id ?? feedbackId };
    } catch (err) {
      console.error(
        `[${feedbackId}] CRM feedback save failed:`,
        err instanceof Error ? err.message : err
      );
      return { ok: false, error: "Failed to save feedback" };
    }
  },
};

// ---------------------------------------------------------------------------
// Adapter selection - config-gated.
//   CRM env present       -> CRM adapter (primary; feedback lives in the CRM)
//   CRM env absent + dev  -> local JSONL adapter (real local dev convenience)
//   CRM env absent + prod -> THROW (honest UI error - never a fake success)
// ---------------------------------------------------------------------------

export function getFeedbackAdapter(): FeedbackAdapter {
  const hasCrmConfig =
    !!process.env.CRM_PUBLIC_URL && !!process.env.CRM_PUBLIC_API_KEY;
  if (hasCrmConfig) {
    return crmFeedbackAdapter;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Feedback storage not configured (CRM_PUBLIC_URL, CRM_PUBLIC_API_KEY)"
    );
  }
  return localFeedbackAdapter;
}
