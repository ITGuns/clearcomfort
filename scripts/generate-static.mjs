/**
 * Build-time generation of files that must match the deployment config:
 *   - dist/sitemap.xml   (URLs built from VITE_SITE_ORIGIN, /admin excluded)
 *   - dist/robots.txt    (sitemap line points at the real domain)
 *   - a hidden static form in dist/index.html when Netlify Forms is enabled,
 *     which is how Netlify discovers a form in a client-rendered SPA.
 *
 * Runs automatically after `vite build` (see package.json).
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(root, 'dist')

/**
 * Hosts inject env vars into process.env, but a local `npm run build` only has
 * them in .env — which Vite loads for the app but not for this script. Read it
 * so local and hosted builds produce identical output.
 */
function loadEnvFile() {
  try {
    for (const line of readFileSync(resolve(root, '.env'), 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/)
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '')
    }
  } catch {
    /* no .env — hosted build or fresh clone */
  }
}
loadEnvFile()

const ORIGIN = (process.env.VITE_SITE_ORIGIN || 'https://www.clearcomfortnc.com').trim().replace(/\/+$/, '')
const NETLIFY_FORMS = (process.env.VITE_NETLIFY_FORMS || '').trim() === 'true'

/** Every public route. Keep in sync with src/App.tsx — /admin is intentionally absent. */
const ROUTES = [
  '/',
  '/about-us',
  '/hvac',
  '/hvac-repair',
  '/plumbing',
  '/plumbing-repair',
  '/water-heater-repair',
  '/water-filtration-services',
  '/backflow-services',
  '/crawl-space-services',
  '/testimonials',
  '/faq',
  '/contact-us',
  '/service-areas',
  '/holly-springs-nc',
  '/apex-nc',
  '/fuquay-varina-nc',
  '/blog',
  '/heat-waves-in-nc-how-to-keep-your-home-cool',
  '/indoor-air-quality-guide-allergies-pets-kids-more',
  '/spring-hvac-checklist-for-north-carolina-homeowners',
  '/common-plumbing-issues-households-experience-when-you-should-hire-a-plumber',
  '/the-importance-of-regular-hvac-system-maintenance',
  '/when-should-you-replace-your-water-heater',
  '/signs-you-need-your-plumbing-repaired',
  '/the-benefits-of-hvac-repair',
  '/signs-you-need-your-water-heater-repaired',
  '/terms---conditions',
  '/privacy-policy',
  '/thank-you',
]

const today = new Date().toISOString().slice(0, 10)

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${ROUTES.map((r) => `  <url><loc>${ORIGIN}${r}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`
writeFileSync(resolve(dist, 'sitemap.xml'), sitemap)

const robots = `User-agent: *
Allow: /
Disallow: /admin

Sitemap: ${ORIGIN}/sitemap.xml
`
writeFileSync(resolve(dist, 'robots.txt'), robots)

// Netlify only detects forms present in the served HTML. A client-rendered
// React form is invisible to it, so we inject a hidden static twin with the
// same field names the runtime posts.
if (NETLIFY_FORMS) {
  const indexPath = resolve(dist, 'index.html')
  let html = readFileSync(indexPath, 'utf8')
  const fields = [
    'name',
    'email',
    'phone',
    'service',
    'propertyType',
    'description',
    'preferredTime',
    'source',
    'submittedAt',
    '_subject',
  ]
  const hiddenForm = `<form name="service-request" netlify netlify-honeypot="bot-field" hidden>
${fields.map((f) => `      <input type="text" name="${f}" />`).join('\n')}
      <input type="text" name="bot-field" />
    </form>`
  html = html.replace('<div id="root"></div>', `${hiddenForm}\n    <div id="root"></div>`)
  writeFileSync(indexPath, html)
  console.log('✓ Netlify Forms: hidden static form injected into dist/index.html')
}

console.log(`✓ sitemap.xml + robots.txt generated for ${ORIGIN} (${ROUTES.length} URLs)`)
