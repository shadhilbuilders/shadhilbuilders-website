import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-only Supabase client factory.
 *
 * SECURITY: uses the service_role key, which bypasses RLS. This module must
 * never be imported from a client component - Next only strips server modules
 * from the bundle when the importing chain stays server-side ("use server"
 * actions, server components, route handlers). Enforced by audit:
 *   the service key env name must never carry the NEXT_PUBLIC_ prefix
 */
let client: SupabaseClient | null = null;

export function getSupabaseServerClient(): SupabaseClient {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error(
      "Supabase env vars not configured (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)"
    );
  }
  client = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}