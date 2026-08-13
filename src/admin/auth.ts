import { useSyncExternalStore } from 'react'

/**
 * DEMO AUTHENTICATION — a client-side gate so the dashboard isn't casually
 * reachable, clearly labeled in the login UI.
 *
 * INTEGRATION POINT: replace with real authentication (session cookies +
 * server-verified credentials, or an identity provider) before production.
 * Client-side checks alone can never protect real customer data.
 */

const KEY = 'cc_admin_session'
const DEMO_PASSWORD = 'clearcomfort'

const listeners = new Set<() => void>()

export function isAuthed(): boolean {
  try {
    return sessionStorage.getItem(KEY) === 'true'
  } catch {
    return false
  }
}

export function login(password: string): boolean {
  if (password.trim().toLowerCase() !== DEMO_PASSWORD) return false
  try {
    sessionStorage.setItem(KEY, 'true')
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l())
  return true
}

export function logout(): void {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l())
}

export function useAuthed(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => isAuthed(),
  )
}
