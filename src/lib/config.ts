/**
 * Deployment configuration, read from Vite env vars at build time.
 *
 * Every value has a safe default so a fresh clone still builds and runs.
 * See .env.example and DEPLOY.md for what to set before going live.
 */

function env(key: string): string {
  const value = (import.meta.env as Record<string, string | undefined>)[key]
  return typeof value === 'string' ? value.trim() : ''
}

/** Canonical origin for meta tags and the sitemap. No trailing slash. */
export const SITE_ORIGIN = (env('VITE_SITE_ORIGIN') || 'https://www.clearcomfortnc.com').replace(/\/+$/, '')

/**
 * Where service requests are POSTed as JSON.
 *
 * Works with any endpoint that accepts a JSON body — a form service
 * (Formspree, Basin, Web3Forms), a serverless function, or your own API.
 * Leave empty and the site will NOT pretend a request was delivered: the
 * forms fall back to phone/text/email, which always work.
 */
export const LEAD_ENDPOINT = env('VITE_LEAD_ENDPOINT')

/**
 * Netlify Forms mode. When deploying to Netlify, set this to "true" and
 * submissions post back to the site itself — Netlify captures them and emails
 * you, with no backend code and no third-party service.
 */
export const USE_NETLIFY_FORMS = env('VITE_NETLIFY_FORMS') === 'true'

/** True when a submitted request actually reaches the business. */
/** Supabase is a delivery route too — leads insert straight into the database. */
const SUPABASE_READY = Boolean(env('VITE_SUPABASE_URL') && env('VITE_SUPABASE_ANON_KEY'))

export const LEAD_DELIVERY_ENABLED = Boolean(LEAD_ENDPOINT) || USE_NETLIFY_FORMS || SUPABASE_READY

/**
 * The staff dashboard is a local-only prototype with a client-side password,
 * so it is EXCLUDED from production builds unless explicitly enabled.
 * It stays on automatically in `npm run dev`.
 */
export const ADMIN_ENABLED = env('VITE_ENABLE_ADMIN') === 'true' || import.meta.env.DEV

/** Optional: a real analytics endpoint/site id. Empty = local-only tracking. */
export const ANALYTICS_DOMAIN = env('VITE_ANALYTICS_DOMAIN')
