import { useEffect, useSyncExternalStore } from 'react'
import { isSupabaseConfigured, supabase } from '../supabase'
import { ORDER_COLUMN, TABLES, itemToRow, normaliseId, rowToItem } from './mappers'
import { seedConfigOnly, seedIfEmpty } from './seed'
import { clearEvents } from '../analytics'

/**
 * Dashboard data layer.
 *
 * Backed by Supabase when configured: every collection is fetched once per
 * mount, kept live by a realtime subscription, and mirrored into an in-memory
 * cache so the existing synchronous `useCollection()` interface still works —
 * which is why the ten dashboard pages needed no changes.
 *
 * Without Supabase configured it falls back to browser localStorage, so
 * `npm run dev` still works offline with the demo seed.
 */

export type CollectionKey =
  | 'leads'
  | 'opportunities'
  | 'conversations'
  | 'reviews'
  | 'appointments'
  | 'content'

const PREFIX = 'cc_data_'
const REMOTE = isSupabaseConfigured

let version = 0
const listeners = new Set<() => void>()
/** Collection cache; the source of truth for reads while mounted. */
const cache = new Map<CollectionKey, unknown[]>()
const loaded = new Set<CollectionKey>()
const localCache = new Map<string, unknown>()

function emit() {
  version++
  localCache.clear()
  listeners.forEach((l) => l())
}

/* ------------------------------------------------------------ local storage */

function readLocal<T>(key: string, fallback: T): T {
  const cacheKey = `${key}@${version}`
  if (localCache.has(cacheKey)) return localCache.get(cacheKey) as T
  let value = fallback
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw != null) value = JSON.parse(raw) as T
  } catch {
    /* corrupted or unavailable */
  }
  localCache.set(cacheKey, value)
  return value
}

function writeLocal(key: string, value: unknown) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    /* storage full or unavailable */
  }
  emit()
}

function wipeLocal() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(PREFIX) || k === 'cc_seeded')
    .forEach((k) => localStorage.removeItem(k))
}

/* ----------------------------------------------------------------- remote io */

async function fetchCollection(key: CollectionKey) {
  if (!supabase) return
  const { data, error } = await supabase
    .from(TABLES[key])
    .select('*')
    .order(ORDER_COLUMN[key], { ascending: false, nullsFirst: false })

  if (error) {
    // Most often this is RLS denying a signed-out or non-staff user, which is
    // expected — leave the cache empty rather than surfacing a scary error.
    console.warn(`[db] could not load ${key}:`, error.message)
    cache.set(key, [])
  } else {
    cache.set(key, (data ?? []).map((row) => rowToItem(key, row)))
  }
  loaded.add(key)
  emit()
}

/** Subscribes a collection to realtime changes; returns an unsubscribe fn. */
function subscribe(key: CollectionKey): () => void {
  const client = supabase
  if (!client) return () => {}
  const channel = client
    .channel(`public:${TABLES[key]}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: TABLES[key] }, () => {
      // Refetch rather than patching: simpler, and these tables are small.
      void fetchCollection(key)
    })
    .subscribe()
  return () => {
    void client.removeChannel(channel)
  }
}

/**
 * Writes are optimistic, so a rejection has to be announced after the fact —
 * the row is already on screen and the page has already said "saved". Listeners
 * (see AdminApp) turn this into a visible correction, because the alternative
 * is a change that appears to succeed and then vanishes on the next refetch.
 */
export const DB_ERROR_EVENT = 'cc:db-write-failed'

function reportWriteFailure(key: CollectionKey, message: string) {
  console.error(`[db] write failed for ${key}:`, message)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(DB_ERROR_EVENT, { detail: { key, message } }))
  }
}

/* --------------------------------------------------------------- public api */

export const db = {
  list<T extends { id: string }>(key: CollectionKey): T[] {
    if (REMOTE) return (cache.get(key) ?? []) as T[]
    seedIfEmpty()
    return readLocal<T[]>(key, [])
  },

  get<T extends { id: string }>(key: CollectionKey, id: string): T | undefined {
    return db.list<T>(key).find((x) => x.id === id)
  },

  upsert<T extends { id: string }>(key: CollectionKey, item: T): T {
    if (REMOTE && supabase) {
      // Optimistic: update the cache now so the UI responds immediately, then
      // reconcile with whatever the database actually stored.
      const items = [...db.list<T>(key)]
      const i = items.findIndex((x) => x.id === item.id)
      if (i >= 0) items[i] = item
      else items.unshift(item)
      cache.set(key, items)
      emit()

      const row = normaliseId(itemToRow(key, item))
      void supabase
        .from(TABLES[key])
        .upsert(row, { onConflict: 'id' })
        .then(({ error }) => {
          // A rejected write used to fail in console only: the optimistic row
          // appeared, the page said "saved", then the refetch below quietly
          // removed it again. Announce it so the UI can tell the truth.
          if (error) reportWriteFailure(key, error.message)
          void fetchCollection(key)
        })
      return item
    }

    const items = db.list<T>(key)
    const i = items.findIndex((x) => x.id === item.id)
    if (i >= 0) items[i] = item
    else items.unshift(item)
    writeLocal(key, items)
    return item
  },

  remove(key: CollectionKey, id: string) {
    if (REMOTE && supabase) {
      cache.set(
        key,
        db.list(key).filter((x) => x.id !== id),
      )
      emit()
      void supabase
        .from(TABLES[key])
        .delete()
        .eq('id', id)
        .then(({ error }) => {
          if (error) reportWriteFailure(key, error.message)
          void fetchCollection(key)
        })
      return
    }
    writeLocal(
      key,
      db.list(key).filter((x) => x.id !== id),
    )
  },

  /** Settings live in localStorage in both modes — they are per-device prefs. */
  getConfig<T>(key: string, fallback: T): T {
    if (!REMOTE) seedIfEmpty()
    return readLocal<T>(`config_${key}`, fallback)
  },

  setConfig<T>(key: string, value: T) {
    writeLocal(`config_${key}`, value)
  },

  /**
   * Deletes every record, for real.
   *
   * Against Postgres this was previously a no-op that still reported success —
   * staff confirmed a dialog promising every lead would be erased, saw "All
   * data cleared", and nothing happened. Now it either does it or says why not.
   */
  async clearRemote(): Promise<{ error: string | null }> {
    if (!REMOTE || !supabase) return { error: 'Not connected to a database.' }
    // Leads cascade to opportunities, appointments, conversations and review
    // requests, but content_items stand alone — and unclaimed chat threads have
    // no lead, so neither is reached by the cascade. Delete every table.
    for (const key of Object.keys(TABLES) as CollectionKey[]) {
      const { error } = await supabase
        .from(TABLES[key])
        .delete()
        .not('id', 'is', null) // PostgREST refuses an unfiltered delete
      if (error) return { error: `${TABLES[key]}: ${error.message}` }
    }
    clearEvents()
    await Promise.all((Object.keys(TABLES) as CollectionKey[]).map((k) => fetchCollection(k)))
    emit()
    return { error: null }
  },

  /** Restores the demo seed. Local mode only — it never touches real data. */
  reset() {
    if (REMOTE) {
      console.warn('[db] reset is disabled when connected to Supabase')
      return
    }
    wipeLocal()
    seedIfEmpty()
    clearEvents()
    emit()
  },

  /** Empties the local demo store. Local mode only. */
  clear() {
    if (REMOTE) {
      console.warn('[db] clear is disabled when connected to Supabase')
      return
    }
    let savedConfig: [string, string][] = []
    try {
      savedConfig = Object.keys(localStorage)
        .filter((k) => k.startsWith(`${PREFIX}config_`))
        .map((k) => [k, localStorage.getItem(k) as string])
    } catch {
      /* storage unavailable */
    }
    wipeLocal()
    seedConfigOnly()
    try {
      savedConfig.forEach(([k, v]) => localStorage.setItem(k, v))
      localStorage.setItem('cc_seeded', `cleared:${new Date().toISOString()}`)
    } catch {
      /* storage unavailable */
    }
    clearEvents()
    emit()
  },

  /** True when reads are served by Supabase rather than localStorage. */
  isRemote: REMOTE,

  subscribe(listener: () => void): () => void {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}

export function newId(prefix: string): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}

function getVersion() {
  return version
}

/**
 * Reactive list of a collection.
 *
 * Same signature as before the Supabase migration — it returns an array, not a
 * promise — so pages render an empty state while the first fetch is in flight
 * and fill in when it lands.
 */
export function useCollection<T extends { id: string }>(key: CollectionKey): T[] {
  useSyncExternalStore(db.subscribe, getVersion)

  useEffect(() => {
    if (!REMOTE) return
    // Refetch on every mount, not just the first. The realtime channel only
    // exists while a page using this collection is mounted, so anything that
    // changed while you were on another page — including rows cascade-deleted
    // by a lead deletion — was never seen. Fetching only when unloaded left
    // boards showing deals that no longer exist until a full browser reload.
    void fetchCollection(key)
    return subscribe(key)
  }, [key])

  return db.list<T>(key)
}

export function useConfig<T>(key: string, fallback: T): T {
  useSyncExternalStore(db.subscribe, getVersion)
  return db.getConfig(key, fallback)
}

/** Drops cached rows on sign-out so the next user never sees stale data. */
export function resetCache() {
  cache.clear()
  loaded.clear()
  emit()
}
