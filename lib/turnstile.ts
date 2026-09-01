/**
 * Cloudflare Turnstile server-side verification.
 *
 * The client widget alone proves nothing (a bot can render the widget and
 * scrape a token); only the secret-key siteverify call server-side counts.
 *
 * D5: on siteverify being unreachable, verification FAILS OPEN (logged) -
 * the guard is an optimization; the insert is the product.
 */

export type TurnstileResult = {
  ok: boolean;
  reason?: "not-configured" | "missing-token" | "verification-failed" | "siteverify-unreachable";
};

export async function verifyTurnstile(token: string): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return { ok: true, reason: "not-configured" }; // dev/preview: no-op allow
  }
  if (!token || token.trim() === "") {
    return { ok: false, reason: "missing-token" };
  }
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
    });
    const data = (await res.json()) as { success: boolean };
    if (data.success) {
      return { ok: true };
    }
    return { ok: false, reason: "verification-failed" };
  } catch (err) {
    console.warn(
      "[turnstile] siteverify unreachable, failing OPEN:",
      err instanceof Error ? err.message : err
    );
    return { ok: true, reason: "siteverify-unreachable" };
  }
}