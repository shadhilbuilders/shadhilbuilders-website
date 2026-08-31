import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { fetchMock } = vi.hoisted(() => ({ fetchMock: vi.fn() }));
vi.stubGlobal("fetch", fetchMock);

import { verifyTurnstile } from "@/lib/turnstile";

beforeEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
  fetchMock.mockResolvedValue(
    new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    })
  );
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("verifyTurnstile", () => {
  it("allows when TURNSTILE_SECRET_KEY is not configured (dev)", async () => {
    const res = await verifyTurnstile("any-token");
    expect(res.ok).toBe(true);
    expect(res.reason).toBe("not-configured");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("denies an empty/missing token", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    const res = await verifyTurnstile("");
    expect(res.ok).toBe(false);
    expect(res.reason).toBe("missing-token");
  });

  it("denies when siteverify reports success:false", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ success: false }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    const res = await verifyTurnstile("bad-token");
    expect(res.ok).toBe(false);
    expect(res.reason).toBe("verification-failed");
  });

  it("fails OPEN when siteverify is unreachable (D5)", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    fetchMock.mockRejectedValueOnce(new Error("network down"));
    const res = await verifyTurnstile("good-token");
    expect(res.ok).toBe(true);
    expect(res.reason).toBe("siteverify-unreachable");
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});