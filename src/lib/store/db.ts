import { useSyncExternalStore } from 'react'
import { seedConfigOnly, seedIfEmpty } from './seed'
import { clearEvents } from '../analytics'

/**
 * Local-first data layer for the lead-management dashboard.
 *
 * INTEGRATION POINT: every function here is intentionally shaped like an async
 * API client. To connect a real backend/CRM, replace the localStorage calls
 * with fetch() calls and keep the signatures — the UI won't need to change.
 * Until then, all data lives in this browser. Seeded records carry
 * `demo: true` and are labeled in the UI.
 */

export type CollectionKey =
  | 'leads'
  | 'opportunities'
  | 'conversations'
  | 'reviews'
  | 'appointments'
  | 'content'
  | 'automations'

const PREFIX = 'cc_data_'
let version = 0
const listeners = new Set<() => void>()
const cache = new Map<string, unknown>()

function emit() {
  version++
  cache.clear()
  listeners.forEach((l) => l())
}

function read<T>(key: string, fallback: T): T {
  const cacheKey = `${key}@${version}`
  if (cache.has(cacheKey)) return cache.get(cacheKey) as T
  let value = fallback
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw != null) value = JSON.parse(raw) as T
  } catch {
    /* corrupted / unavailable — fall back */
  }
  cache.set(cacheKey, value)
  return value
}

/** Removes every stored collection, config value and the seeded flag. */
function wipe() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(PREFIX) || k === 'cc_seeded')
    .forEach((k) => localStorage.removeItem(k))
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    /* storage full / unavailable */
  }
  emit()
}

export const db = {
  list<T extends { id: string }>(key: CollectionKey): T[] {
    seedIfEmpty()
    return read<T[]>(key, [])
  },
  get<T extends { id: string }>(key: CollectionKey, id: string): T | undefined {
    return db.list<T>(key).find((x) => x.id === id)
  },
  upsert<T extends { id: string }>(key: CollectionKey, item: T): T {
    const items = db.list<T>(key)
    const i = items.findIndex((x) => x.id === item.id)
    if (i >= 0) items[i] = item
    else items.unshift(item)
    write(key, items)
    return item
  },
  remove(key: CollectionKey, id: string) {
    write(
      key,
      db.list(key).filter((x) => x.id !== id),
    )
  },
  getConfig<T>(key: string, fallback: T): T {
    seedIfEmpty()
    return read<T>(`config_${key}`, fallback)
  },
  setConfig<T>(key: string, value: T) {
    write(`config_${key}`, value)
  },
  /** Wipe all dashboard data and restore the demo seed. */
  reset() {
    wipe()
    seedIfEmpty()
    clearEvents()
    emit()
  },
  /**
   * Empty every customer-record collection (leads, opportunities,
   * conversations, appointments, reviews) for a blank testing slate, while
   * keeping the configuration-shaped collections — automation rules, the
   * content registry, missed-call defaults — so those features stay testable.
   * The seeded flag is set so the demo records never repopulate.
   */
  clear() {
    // Settings the user saved on the Settings page (integration endpoints,
    // review URL) are configuration, not test data — carry them across.
    let savedConfig: [string, string][] = []
    try {
      savedConfig = Object.keys(localStorage)
        .filter((k) => k.startsWith(`${PREFIX}config_`) && k !== `${PREFIX}config_missedCall`)
        .map((k) => [k, localStorage.getItem(k) as string])
    } catch {
      /* storage unavailable */
    }
    wipe()
    seedConfigOnly()
    try {
      savedConfig.forEach(([k, v]) => localStorage.setItem(k, v))
      localStorage.setItem('cc_seeded', `cleared:${new Date().toISOString()}`)
    } catch {
      /* storage unavailable */
    }
    // The event log is data too — leaving it would show traffic for records
    // that no longer exist.
    clearEvents()
    emit()
  },
  subscribe(listener: () => void): () => void {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}

export function newId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}

function getVersion() {
  return version
}

/** Reactive list of a collection — re-renders on any store change. */
export function useCollection<T extends { id: string }>(key: CollectionKey): T[] {
  useSyncExternalStore(db.subscribe, getVersion)
  return db.list<T>(key)
}

export function useConfig<T>(key: string, fallback: T): T {
  useSyncExternalStore(db.subscribe, getVersion)
  return db.getConfig(key, fallback)
}
