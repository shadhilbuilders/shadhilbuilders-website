import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { limitMock } = vi.hoisted(() => ({
  limitMock: vi.fn(),
}));

vi.mock("@upstash/ratelimit", () => {
  const RatelimitCtor = vi.fn().mockImplementation(() => ({ limit: limitMock }));
  // @ts-expect-error attach static, test-only module
  RatelimitCtor.fixedWindow = vi.fn(() => ({}));
  return { Ratelimit: RatelimitCtor };
});
vi.mock("@upstash/redis", () => ({
  Redis: { fromEnv: vi.fn() },
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "token");
  limitMock.mockResolvedValue({ success: true });
});

afterEach(() => {
  vi.unstubAllEnvs();
});

async function freshModule() {
  vi.resetModules();
  return await import("@/lib/rate-limit");
}

describe("checkFeedbackRateLimit", () => {
  it("allows a request under the limit", async () => {
    const { checkFeedbackRateLimit } = await freshModule();
    const res = await checkFeedbackRateLimit("1.2.3.4");
    expect(res.ok).toBe(true);
    expect(limitMock).toHaveBeenCalledOnce();
    expect(limitMock).toHaveBeenCalledWith("1.2.3.4");
  });

  it("denies when over the limit and returns retry seconds", async () => {
    limitMock.mockResolvedValueOnce({ success: false, reset: Date.now() + 30_000 });
    const { checkFeedbackRateLimit } = await freshModule();
    const res = await checkFeedbackRateLimit("1.2.3.4");
    expect(res.ok).toBe(false);
    expect(res.retryAfterSec).toBeGreaterThan(0);
    expect(res.retryAfterSec).toBeLessThanOrEqual(30);
  });

  it("always allows when Upstash env vars are absent (no-op)", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    const { checkFeedbackRateLimit } = await freshModule();
    const res = await checkFeedbackRateLimit("1.2.3.4");
    expect(res.ok).toBe(true);
    expect(limitMock).not.toHaveBeenCalled();
  });

  it("fails OPEN with a warning when Upstash errors (D5)", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    limitMock.mockRejectedValueOnce(new Error("upstash down"));
    const { checkFeedbackRateLimit } = await freshModule();
    const res = await checkFeedbackRateLimit("1.2.3.4");
    expect(res.ok).toBe(true);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("exports the tunable constants (10/hour)", async () => {
    const mod = await freshModule();
    expect(mod.RATE_LIMIT_LIMIT).toBe(10);
    expect(mod.RATE_LIMIT_WINDOW_MS).toBe(3_600_000);
  });
});