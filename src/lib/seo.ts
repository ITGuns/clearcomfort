import { useEffect } from 'react'
import { BUSINESS, PRIMARY_AREAS } from './constants'

import { SITE_ORIGIN } from './config'

interface PageMeta {
  title: string
  description: string
  /** Path beginning with '/', used for the canonical URL. */
  path: string
  /** Optional JSON-LD structured data blocks. */
  jsonLd?: object[]
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

/** Sets document title, description, canonical and OG tags + JSON-LD for the current page. */
export function usePageMeta({ title, description, path, jsonLd }: PageMeta) {
  useEffect(() => {
    document.title = title
    setMetaTag('name', 'description', description)
    setMetaTag('property', 'og:title', title)
    setMetaTag('property', 'og:description', description)
    setMetaTag('property', 'og:url', SITE_ORIGIN + path)
    // Absolute, and matching the deployed origin — relative og:image is ignored
    // by most link-preview crawlers.
    setMetaTag('property', 'og:image', `${SITE_ORIGIN}/brand/logo-mark.png`)
    setMetaTag('name', 'twitter:card', 'summary_large_image')

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = SITE_ORIGIN + path

    document.querySelectorAll('script[data-cc-jsonld]').forEach((s) => s.remove())
    for (const block of jsonLd ?? []) {
      const script = document.createElement('script')
      script.type = 'application/ld+json'
      script.dataset.ccJsonld = 'true'
      script.textContent = JSON.stringify(block)
      document.head.appendChild(script)
    }
  }, [title, description, path, jsonLd])
}

export const LOCAL_BUSINESS_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'HVACBusiness',
  name: BUSINESS.name,
  telephone: '+1-919-616-4625',
  email: BUSINESS.email,
  url: SITE_ORIGIN,
  logo: `${SITE_ORIGIN}/brand/logo-mark.png`,
  address: {
    '@type': 'PostalAddress',
    postOfficeBoxNumber: '373',
    addressLocality: BUSINESS.city,
    addressRegion: BUSINESS.state,
    postalCode: BUSINESS.zip,
    addressCountry: 'US',
  },
  areaServed: PRIMARY_AREAS.map((name) => ({ '@type': 'City', name })),
  sameAs: [BUSINESS.facebook],
}

export function serviceJsonLd(name: string, description: string, path: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    url: SITE_ORIGIN + path,
    provider: { '@type': 'HVACBusiness', name: BUSINESS.name, telephone: '+1-919-616-4625' },
    areaServed: PRIMARY_AREAS.map((n) => ({ '@type': 'City', name: n })),
  }
}

export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  }
}
