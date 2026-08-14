import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

/**
 * Staff authentication, backed by Supabase Auth.
 *
 * Being signed in is not sufficient: every table policy also requires a row in
 * `staff` (see supabase/migrations/0001_init.sql). So a stranger who signs up
 * can authenticate but still sees nothing — the dashboard checks membership and
 * signs them back out.
 */

export interface StaffProfile {
  id: string
  email: string
  fullName: string | null
  isAdmin: boolean
}

export type AuthState =
  | { status: 'loading' }
  | { status: 'signed-out' }
  /** Authenticated, but not on the staff roster — no access to any data. */
  | { status: 'not-staff'; email: string }
  | { status: 'signed-in'; profile: StaffProfile }

export async function signIn(email: string, password: string): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase is not configured for this build.' }
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
  if (!error) return { error: null }
  // Supabase returns the same message for wrong password and unknown user,
  // which is the correct behaviour — don't reveal which accounts exist.
  return { error: error.message === 'Invalid login credentials' ? 'Incorrect email or password.' : error.message }
}

export async function signOut(): Promise<void> {
  await supabase?.auth.signOut()
}

export async function sendPasswordReset(email: string): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase is not configured for this build.' }
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/admin`,
  })
  return { error: error?.message ?? null }
}

async function loadProfile(session: Session): Promise<AuthState> {
  if (!supabase) return { status: 'signed-out' }
  const { data, error } = await supabase
    .from('staff')
    .select('id, email, full_name, is_admin')
    .eq('id', session.user.id)
    .maybeSingle()

  if (error || !data) {
    return { status: 'not-staff', email: session.user.email ?? '' }
  }
  return {
    status: 'signed-in',
    profile: { id: data.id, email: data.email, fullName: data.full_name, isAdmin: data.is_admin },
  }
}

/** Current auth state, kept in sync with Supabase's session events. */
export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>(() =>
    isSupabaseConfigured ? { status: 'loading' } : { status: 'signed-out' },
  )

  useEffect(() => {
    if (!supabase) return
    let active = true

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return
      setState(data.session ? await loadProfile(data.session) : { status: 'signed-out' })
    })

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!active) return
      setState(session ? await loadProfile(session) : { status: 'signed-out' })
    })

    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  return state
}
