# Clear Comfort Plumbing, Heating & Cooling — Website + Lead Dashboard

A ground-up rebuild of [clearcomfortnc.com](https://www.clearcomfortnc.com/) as a premium,
conversion-focused marketing site with an integrated lead-management dashboard.

**Stack:** Vite · React 19 · TypeScript (strict) · Tailwind CSS v4 · React Router 7 · lucide-react.
No other runtime dependencies.

## Running it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build to dist/ (+ sitemap.xml, robots.txt)
```

**Staff dashboard:** `/admin` — password `clearcomfort`. Available in `npm run dev` only;
it is **excluded from production builds** unless `VITE_ENABLE_ADMIN=true`, because its
password ships in the JavaScript and its data is per-browser. See *Integration points*.

## Deploying

**Read [DEPLOY.md](DEPLOY.md) before going live.** The short version:

```bash
cp .env.example .env      # then set the two values that matter
```

| Variable | Why it matters |
|---|---|
| `VITE_SITE_ORIGIN` | Canonical/OG/sitemap URLs. Wrong value = SEO pointing at another domain. |
| `VITE_LEAD_ENDPOINT` **or** `VITE_NETLIFY_FORMS` | Where service requests go. Unset = the form honestly tells visitors it couldn't submit and to call instead. |

Netlify, Vercel and Cloudflare Pages configs are already in the repo (`public/_redirects`,
`vercel.json`), so deep links resolve rather than 404.

## Brand system

Everything derives from the **original logo assets** pulled from the live site (never redrawn):

- `public/brand/logo.svg` — the site's actual navbar logo (SVG wrapping the master raster)
- `public/brand/logo-white.png` — footer logo · `logo-mark.png` — circular emblem
- Tokens in `src/index.css`: brand blue `#3058a0`, flame red `#f03038`, sky `#50a8d8`,
  flame gold `#f8a830`, review-star gold `#ba9b5c` — all sampled from the logo files.
- Chart series colors (`#3058a0 · #d3242c · #2e83b8 · #a3701c`) are darker steps of the same
  hues, validated for color-blind safety and contrast.

## Hero variants (A/B switch)

The homepage hero has two implementations, selected by one constant at the top of
`src/site/pages/Home.tsx`:

```ts
const USE_FLUID_HERO = true   // false → classic gradient hero
```

- **`true` (current)** — `HeroFluid.tsx`: a live WebGL fluid-ink background, tuned to brand colors
  (sky→brand-blue currents with rare flame-red streaks over brand navy), plus a word-by-word
  headline reveal. Engine: Pavel Dobryakov's WebGL Fluid Simulation (MIT), in
  `src/site/components/fluid/`.
- **`false`** — the original `Hero.tsx` with static gradient blooms. Nothing else changes; both
  heroes share the same copy, CTAs and analytics events.

Safeguards on the fluid variant: it is **lazy-loaded** (own ~6 kB gzip chunk, so other pages and
non-WebGL/reduced-motion visitors never download it), falls back to the classic gradient when
`prefers-reduced-motion` is set or WebGL is unavailable, and **pauses** its render loop when the
hero scrolls offscreen or the tab is hidden.

## Content

All copy in `src/lib/content/` (services, FAQs, testimonials, blog posts, city pages) is sourced
from the live site — no invented claims, reviews, statistics, or credentials. The original URL
structure is preserved (service pages, city pages and blog posts all resolve at their original
root-level slugs). `public/sitemap.xml` and `robots.txt` are included; JSON-LD
(LocalBusiness/Service/FAQ) is injected per page from `src/lib/seo.ts`.

## What's real vs. demo

| Feature | Status |
|---|---|
| Marketing site, chat assistant, FAQ, blog, service/city pages | Fully functional |
| Click-to-call / text / email | Real — these always work |
| Service request delivery | **Real once `VITE_LEAD_ENDPOINT` or `VITE_NETLIFY_FORMS` is set.** Unset → the form tells the visitor it couldn't submit and points them to phone/email; it never claims a request was received when it wasn't |
| First-party analytics events | Real, but recorded in the visitor's own browser only |
| `/admin` dashboard (pipeline, automations, reviews) | **Prototype, excluded from production builds.** Per-browser data, client-side password |
| SMS / email / review sends, calendar sync | **Not connected** — dashboard actions update local state and say so |

## Integration points (search the code for `INTEGRATION POINT`)

- `src/lib/store/leads.ts` — swap for a real form/CRM endpoint (add server-side validation,
  rate limiting and spam protection there).
- `src/lib/store/db.ts` — the whole data layer is shaped like an async API client; replace
  localStorage calls with fetch() to connect a backend without UI changes.
- `src/lib/analytics.ts` — forward the same event payloads to GA4/Plausible/PostHog.
- `src/site/components/AssistantWidget.tsx` — route `answerFor()` through a server-side LLM
  endpoint to upgrade the rule-based assistant.
- `src/admin/auth.ts` — replace the demo gate with server-verified authentication.
- Missed-call text-back & automations (`/admin/automations`) — wire an SMS/email provider;
  templates and triggers are already configurable.

## Deploying

This is a client-rendered SPA. `public/_redirects` (Netlify/Cloudflare) and `vercel.json` provide
the SPA fallback so every preserved deep-link URL (service pages, city pages, blog slugs) serves
`index.html` instead of a 404 — other hosts need an equivalent rewrite rule.

**SEO note:** per-page titles/meta/JSON-LD are set client-side. Search engines that execute JS
(Google) index this fine, but for perfect crawler/link-preview metadata add prerendering or SSR
(e.g. `vite-plugin-ssr`/prerender step) as a future integration — the per-page metadata already
lives in `src/lib/seo.ts` calls, so a prerender pass can reuse it unchanged.

## GetLayers

The GetLayers MCP server is registered in `.mcp.json` but requires OAuth: run `/mcp` in an
interactive `claude` session to authorize it, after which its design workflow
(`getlayers_start`, templates, scenes, compositions) becomes available for future iterations.
