/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SITE_ORIGIN?: string
  readonly VITE_LEAD_ENDPOINT?: string
  readonly VITE_NETLIFY_FORMS?: string
  readonly VITE_ENABLE_ADMIN?: string
  readonly VITE_ANALYTICS_DOMAIN?: string
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_ANON_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv & { readonly DEV: boolean; readonly PROD: boolean; readonly MODE: string }
}
