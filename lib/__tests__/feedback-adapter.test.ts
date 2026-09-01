import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the server client factory before importing the adapter
vi.mock("@/lib/supabase-server", () => ({
  getSupabaseServerClient: vi.fn(),
}));

import { getFeedbackAdapter } from "@/lib/feedback-adapter";
import { getSupabaseServerClient } from "@/lib/supabase-server";

const fromChain = {
  insert: vi.fn().mockReturnThis(),
  select: vi.fn().mockReturnThis(),
  single: vi.fn(),
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
  vi.stubEnv("NODE_ENV", "test");
  // Default: Supabase configured
  vi.stubEnv("SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "publishable-key");
  vi.mocked(getSupabaseServerClient).mockReturnValue({
    from: () => fromChain,
  } as never);
});

// process.env mutation doesn't survive between vitest environments the way
// vi.stubEnv + expect on getFeedbackAdapter would for selection logic - so
// selection is tested through behavior: submit() routes to the right backend.
describe("getFeedbackAdapter / submit", () => {
  it("inserts via Supabase when configured and returns the FB- id", async () => {
    fromChain.single.mockResolvedValueOnce({
      data: { feedback_id: "FB-ABCD12" },
      error: null,
    });
    const adapter = getFeedbackAdapter();
    const result = await adapter.submit({ rating: 5 });
    expect(result.ok).toBe(true);
    expect(result.feedbackId).toMatch(/^FB-/);
    expect(fromChain.insert).toHaveBeenCalledOnce();
    const row = fromChain.insert.mock.calls[0][0];
    expect(row.rating).toBe(5);
    expect(row.status).toBe("new");
  });

  it("returns ok:false when the insert reports an error", async () => {
    fromChain.single.mockResolvedValueOnce({
      data: null,
      error: { message: "insert failed" },
    });
    const result = await getFeedbackAdapter().submit({ rating: 3 });
    expect(result.ok).toBe(false);
    expect(result.error).toBe("Failed to save feedback");
  });

  it("appends JSONL in dev when config is absent", async () => {
    vi.stubEnv("SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "");
    const result = await getFeedbackAdapter().submit({ rating: 4 });
    expect(result.ok).toBe(true);
    expect(result.feedbackId).toMatch(/^FB-/);
    const fs = await import("fs");
    const line = fs
      .readFileSync(".data/feedback.jsonl", "utf8")
      .trim()
      .split("\n")
      .at(-1);
    expect(JSON.parse(line as string).rating).toBe(4);
  });
});