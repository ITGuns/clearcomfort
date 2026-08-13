import type { AnalyticsEvent } from './types'

/**
 * Lightweight first-party event tracker.
 *
 * INTEGRATION POINT: swap `persist` for a real analytics provider
 * (GA4, Plausible, PostHog…) by sending the same event payloads there.
 * Until then, events are stored locally in this browser only, so the
 * admin Analytics page reflects real interactions on this device —
 * clearly separated from the seeded demo series.
 */
const KEY = 'cc_analytics_events'
const MAX_EVENTS = 1000

export function track(name: string, meta?: Record<string, string>): void {
  const event: AnalyticsEvent = { at: new Date().toISOString(), name, meta }
  try {
    const events = getEvents()
    events.push(event)
    localStorage.setItem(KEY, JSON.stringify(events.slice(-MAX_EVENTS)))
    window.dispatchEvent(new CustomEvent('cc:analytics'))
  } catch {
    /* storage unavailable (private mode) — drop silently */
  }
}

export function getEvents(): AnalyticsEvent[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as AnalyticsEvent[]) : []
  } catch {
    return []
  }
}

export function clearEvents(): void {
  localStorage.removeItem(KEY)
  window.dispatchEvent(new CustomEvent('cc:analytics'))
}
