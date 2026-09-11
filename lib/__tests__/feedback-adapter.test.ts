import { describe, it, expect, vi, beforeEach } from "vitest";

import {
  crmFeedbackAdapter,
  getFeedbackAdapter,
} from "@/lib/feedback-adapter";

// --- CRM adapter behavior (fetch-based) ---

async function mockFetchOnce(
  status: number,
  body: unknown
): Promise<ReturnType<typeof vi.fn>> {
  const fetchMock = vi.fn().mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    text: vi.fn().mockResolvedValueOnce(JSON.stringify(body)),
    json: vi.fn().mockResolvedValueOnce(body),
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("crmFeedbackAdapter", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("CRM_FEEDBACK_URL", "https://api.shadhilbuilders.in");
    vi.stubEnv("CRM_FEEDBACK_API_KEY", "test-key");
  });

  it("POSTs to the CRM /api/public/feedback with the api key and returns the CRM id", async () => {
    const fetchMock = await mockFetchOnce(201, { ok: true, id: "fb_crm_1" });
    const result = await crmFeedbackAdapter.submit({
      rating: 5,
      name: "Amit",
      project: "shadhil-metro-heights",
      message: "Great site",
    });
    expect(result.ok).toBe(true);
    expect(result.feedbackId).toBe("fb_crm_1");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.shadhilbuilders.in/api/public/feedback");
    expect((init.headers as Record<string, string>)["x-api-key"]).toBe("test-key");
    const body = JSON.parse(String(init.body)) as Record<string, unknown>;
    expect(body.rating).toBe(5);
    expect(body.message).toBe("Great site");
  });

  it("returns ok:false with an honest error when the API responds non-2xx", async () => {
    await mockFetchOnce(500, { message: "boom" });
    const result = await crmFeedbackAdapter.submit({ rating: 3 });
    expect(result.ok).toBe(false);
    expect(result.error).toBe("Failed to save feedback");
  });

  it("returns ok:false without calling fetch when CRM env is missing", async () => {
    vi.stubEnv("CRM_FEEDBACK_URL", "");
    vi.stubEnv("CRM_FEEDBACK_API_KEY", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const result = await crmFeedbackAdapter.submit({ rating: 4 });
    expect(result.ok).toBe(false);
    expect(result.error).toContain("not configured");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("strips a trailing slash from the base URL before POSTing", async () => {
    vi.stubEnv("CRM_FEEDBACK_URL", "https://api.shadhilbuilders.in/");
    const fetchMock = await mockFetchOnce(201, { ok: true, id: "fb_x" });
    await crmFeedbackAdapter.submit({ rating: 2 });
    const url = (fetchMock.mock.calls[0] as [string])[0];
    expect(url).not.toContain("//api/public");
    expect(url).toBe("https://api.shadhilbuilders.in/api/public/feedback");
  });
});

describe("getFeedbackAdapter / submit selection", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.stubEnv("NODE_ENV", "test");
  });

  it("uses the CRM adapter when CRM env is present", () => {
    vi.stubEnv("CRM_FEEDBACK_URL", "https://api.shadhilbuilders.in");
    vi.stubEnv("CRM_FEEDBACK_API_KEY", "key");
    expect(getFeedbackAdapter()).toBe(crmFeedbackAdapter);
  });

  it("throws in production when neither CRM config is present (honest UI error)", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("CRM_FEEDBACK_URL", "");
    vi.stubEnv("CRM_FEEDBACK_API_KEY", "");
    expect(() => getFeedbackAdapter()).toThrow(/not configured/);
  });

  it("appends JSONL in dev when CRM config is absent", async () => {
    vi.stubEnv("CRM_FEEDBACK_URL", "");
    vi.stubEnv("CRM_FEEDBACK_API_KEY", "");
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
