# Deploying the Clear Comfort site

The site is a static SPA. It builds to `dist/` and can be hosted anywhere that
serves static files with an SPA fallback.

---

## Before you go live — required

### 1. Set the domain

`VITE_SITE_ORIGIN` decides what every canonical tag, Open Graph URL and sitemap
entry points at. **If it is wrong, you are telling Google your content belongs
to a different site.**

```
VITE_SITE_ORIGIN=https://www.clearcomfortnc.com
```

Set it to whatever domain actually serves the site — including for a staging
deploy, where it should be the staging URL.

### 2. Make the request form reach you

Pick **one**. If you skip this, the form still works, but it tells visitors it
could not submit and asks them to call, text or email — nothing is silently
lost, but you also capture nothing online.

**Option A — Netlify Forms** (simplest if hosting on Netlify; no third party)

```
VITE_NETLIFY_FORMS=true
```

The build injects the hidden static form Netlify needs to discover the form in a
client-rendered app. Submissions appear under **Forms** in the Netlify dashboard;
add an email notification there so requests land in your inbox.

**Option B — any JSON endpoint** (Formspree, Basin, Web3Forms, your own API)

```
VITE_LEAD_ENDPOINT=https://formspree.io/f/your-form-id
```

The site POSTs JSON: `name`, `email`, `phone`, `service`, `propertyType`,
`description`, `preferredTime`, `source`, `submittedAt`, `_subject`.

> Whichever you choose, **submit one real test request after deploying** and
> confirm it arrives. This is the single most important check — a plumbing lead
> that vanishes is a customer lost to a competitor.

### 3. Leave the staff dashboard off

`VITE_ENABLE_ADMIN` defaults to off. Production builds then contain **none** of
the dashboard code, and `/admin` 404s. Keep it that way for a public site: the
dashboard's password lives in the JavaScript and its data is per-browser, so it
is a prototype, not a real CRM. It is always available in `npm run dev`.

---

## Deploying

```bash
npm ci
npm run build     # → dist/  (also generates sitemap.xml + robots.txt)
```

| Host | Build command | Publish dir | Notes |
|---|---|---|---|
| **Netlify** | `npm run build` | `dist` | `public/_redirects` already handles SPA routing |
| **Vercel** | `npm run build` | `dist` | `vercel.json` already rewrites all routes |
| **Cloudflare Pages** | `npm run build` | `dist` | `_redirects` is picked up automatically |
| **Other / nginx** | `npm run build` | `dist` | Add a fallback rewriting unknown paths to `/index.html` |

Set the environment variables above in the host's dashboard, not in the repo.
`.env` is gitignored — never commit real endpoints or keys.

**Without an SPA fallback, every page except the homepage 404s.** The configs
for Netlify/Vercel/Cloudflare are already in the repo.

---

## After deploying — verify

- [ ] Submit a real service request → **it arrives in your inbox**
- [ ] Visit a deep link directly, e.g. `/hvac-repair`, `/holly-springs-nc` → loads (no 404)
- [ ] `/sitemap.xml` and `/robots.txt` show your real domain
- [ ] `/admin` returns the 404 page
- [ ] View source on any page → the canonical tag matches your domain
- [ ] Phone and text links work from a phone
- [ ] Submit the sitemap in Google Search Console

---

## Still outstanding — owner decisions

These are not code problems; they need a decision or a document from you.

1. **Photography licensing.** The 25 photos in `public/images/` have no license
   or attribution recorded anywhere in this repo. Confirm they are licensed for
   commercial use, or replace them with your own job photos — which convert
   better anyway. Record the source in `public/images/CREDITS.md`.
2. **Legal review.** `/privacy-policy` and `/terms---conditions` are written to
   describe what this site actually does, but they have **not been reviewed by
   an attorney**. Have your lawyer read them before relying on them.
3. **Google Business Profile.** The "Review Us on Google" link uses a search URL.
   Replace `googleReviewUrl` in `src/lib/constants.ts` with your Business
   Profile's direct review link so customers land straight on the review box.

---

## What is still a prototype

Real and working: the whole marketing site, the request form (once an endpoint
is set), the assistant's guidance and lead capture, click-to-call/text.

Prototype only, and excluded from production builds: the `/admin` dashboard —
its login, shared pipeline, SMS/email automations and review requests. Making
those real needs a backend (hosted database + auth, plus Twilio for SMS and an
email provider). `src/lib/store/db.ts` is deliberately shaped like an async API
client so that swap does not require rewriting the interface.
