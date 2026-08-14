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

/**
 * Changes the signed-in user's password.
 *
 * The current password is verified first by re-authenticating with it. Supabase
 * does not require this, but without it anyone who found an unlocked, signed-in
 * machine could silently take over the account.
 */
export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase is not configured for this build.' }
  if (newPassword.length < 8) return { error: 'Use at least 8 characters for the new password.' }

  const { data } = await supabase.auth.getUser()
  const email = data.user?.email
  if (!email) return { error: 'You are not signed in.' }

  const { error: reauthError } = await supabase.auth.signInWithPassword({ email, password: currentPassword })
  if (reauthError) return { error: 'Your current password is not correct.' }

  const { error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) return { error: error.message }

  // Changing a password does not, on its own, end sessions that are already
  // signed in — so a phone or laptop still holding a token would keep working
  // for weeks. That is the opposite of what someone changing a password
  // expects, so every other session is revoked here. This one survives.
  await supabase.auth.signOut({ scope: 'others' })
  return { error: null }
}

/**
 * Changes the sign-in email immediately — no confirmation emails.
 *
 * Supabase's own flow emails confirmation links, which requires SMTP and URL
 * configuration this project doesn't have, so those links either never arrived
 * or pointed nowhere. Instead `change_sign_in_email` (a database function, see
 * 0004_instant_email_change.sql) verifies the current password against the
 * stored hash and rewrites the address in one step. The UI asks for the new
 * address twice to catch typos, since no confirmation link will.
 */
export async function changeEmail(newEmail: string, currentPassword: string): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase is not configured for this build.' }
  const next = newEmail.trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next)) return { error: 'Enter a valid email address.' }

  // The function returns null on success or a human-readable error message;
  // all real checks (password, staff, duplicates) happen in the database.
  const { data, error } = await supabase.rpc('change_sign_in_email', {
    new_email: next,
    current_password: currentPassword,
  })
  if (error) return { error: error.message }
  if (data) return { error: data as string }

  // The session token still carries the old email until it refreshes; force
  // that now so the dashboard shows the new address immediately.
  await supabase.auth.refreshSession()
  return { error: null }
}

/** Updates the display name on the staff roster. */
export async function changeDisplayName(fullName: string): Promise<{ error: string | null }> {
  if (!supabase) return { error: 'Supabase is not configured for this build.' }
  const { data } = await supabase.auth.getUser()
  if (!data.user) return { error: 'You are not signed in.' }
  const { error } = await supabase.from('staff').update({ full_name: fullName.trim() }).eq('id', data.user.id)
  return { error: error?.message ?? null }
}

/**
 * NOT WIRED TO ANY UI. Kept for the day SMTP exists.
 *
 * The sign-in page's "Forgot password" link was removed because this project
 * has no mail sender — Supabase's built-in one refuses with "email rate limit
 * exceeded" — so it promised a reset link that never arrived. Until SMTP is
 * configured, reset passwords from the Supabase dashboard instead.
 *
 * Restoring it needs more than this call: `detectSessionInUrl` is false in
 * src/lib/supabase.ts, so nothing currently handles the recovery link when the
 * user clicks it, and a route would have to consume the token and offer a
 * new-password form.
 */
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
