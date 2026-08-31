import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

/**
 * Shared durable rate limiter (Upstash REST, serverless-safe).
 *
 * Review decision D5: the limiter is an optimization, not the product. If
 * Upstash is unreachable the check FAILS OPEN (submission proceeds, honeypot
 * + Turnstile still apply) with a loud console.warn.
 *
 * The limiter is built lazily on first use so env vars set at cold start
 * (Vercel) are visible; it is memoized after that. Env-absent builds return
 * a no-op allow without ever touching Redis.
 *
 * Shared by design so the /api enquiries endpoint can adopt it later
 * (TODOS.md D14 reversal follow-up) without a second implementation.
 */

export const RATE_LIMIT_LIMIT = 10; // tunable; carrier NAT may cluster users
export const RATE_LIMIT_WINDOW_MS = 3_600_000; // 1 hour fixed window

type Limiter = { limit(key: string): Promise<{ success: boolean; reset?: number }> };
let limiter: Limiter | null | undefined; // undefined = not yet initialized

function getLimiter(): Limiter | null {
  if (limiter !== undefined) return limiter;
  const hasUpstashConfig =
    !!process.env.UPSTASH_REDIS_REST_URL && !!process.env.UPSTASH_REDIS_REST_TOKEN;
  limiter = hasUpstashConfig
    ? new Ratelimit({
        redis: Redis.fromEnv(),
        limiter: Ratelimit.fixedWindow(RATE_LIMIT_LIMIT, "1 h"),
        prefix: "feedback",
      })
    : null;
  return limiter;
}

/** Test hook: drop the memoized limiter so env changes take effect. */
export function __resetRateLimiterForTests(): void {
  limiter = undefined;
}

export type RateLimitResult = {
  ok: boolean;
  retryAfterSec?: number;
};

export async function checkFeedbackRateLimit(ip: string): Promise<RateLimitResult> {
  const active = getLimiter();
  if (!active) return { ok: true }; // env absent (dev/preview): no-op allow
  try {
    const res = await active.limit(ip);
    if (res.success) return { ok: true };
    const reset = res.reset ?? Date.now() + RATE_LIMIT_WINDOW_MS;
    const retryAfterSec = Math.max(1, Math.ceil((reset - Date.now()) / 1000));
    return { ok: false, retryAfterSec };
  } catch (err) {
    console.warn(
      `[rate-limit] Upstash unavailable, failing OPEN:`,
      err instanceof Error ? err.message : err
    );
    return { ok: true }; // D5: fail-open, logged
  }
}

/** First IP from x-forwarded-for (set by Vercel); fallback "unknown". */
export function ipFromHeaders(h: Headers): string {
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}