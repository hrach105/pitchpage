import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Server-only client with the service role key. Bypasses RLS — never import in client components.
// Returns null when SUPABASE_SERVICE_ROLE_KEY isn't configured, so features degrade gracefully.
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.PITCHPAGE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createSupabaseClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
