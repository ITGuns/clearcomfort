import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Supabase browser client.
 *
 * The anon key is public by design — it ships in the bundle. Security comes
 * from Row Level Security, not from hiding this key: with the policies in
 * supabase/migrations/0001_init.sql, an anonymous caller can read nothing and
 * write nothing. Only signed-in users listed in the `staff` table can touch
 * customer data.
 *
 * Both values are optional so the site still builds and runs without Supabase
 * configured; `isSupabaseConfigured` gates the features that need it.
 */

const url = (import.meta.env.VITE_SUPABASE_URL ?? '').trim()
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim()

export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    })
  : null

/** Narrowing helper for call sites that must have a client. */
export function requireSupabase(): SupabaseClient {
  if (!supabase) throw new Error('Supabase is not configured (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)')
  return supabase
}
