import { supabase } from '../supabase'

/**
 * Transport for the visitor half of a live chat.
 *
 * A visitor has no login, so each thread carries an unguessable token that the
 * browser stores. That token is the only capability to read or write the
 * thread, and every call below goes through a SECURITY DEFINER function that
 * touches exactly one row (migration 0006) — so `anon` holds no table
 * permissions and one visitor can never see another's conversation.
 *
 * The token lives in sessionStorage rather than localStorage: a chat should
 * survive a page navigation, but not outlive the browser session on what might
 * be a shared computer.
 */

const TOKEN_KEY = 'cc_chat_token'

export interface VisitorMessage {
  at: string
  from: 'customer' | 'business' | 'assistant' | 'system'
  text: string
}

function readToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY)
  } catch {
    return null // private mode, storage disabled — chat still works, just not resumable
  }
}

function writeToken(token: string) {
  try {
    sessionStorage.setItem(TOKEN_KEY, token)
  } catch {
    /* not fatal: the thread still exists for staff, it just can't be resumed */
  }
}

export function currentToken(): string | null {
  return readToken()
}

/**
 * Ensures a thread exists, creating one on the visitor's first message.
 *
 * `created` matters to the caller: starting a thread already records the
 * opening message, so appending it again would show it twice. Returns a null
 * token if chat can't be reached — the widget must keep working locally then,
 * since a dead database is no reason to stop answering questions.
 */
export async function ensureThread(firstMessage: string): Promise<{ token: string | null; created: boolean }> {
  const existing = readToken()
  if (existing) return { token: existing, created: false }
  if (!supabase) return { token: null, created: false }

  const { data, error } = await supabase.rpc('start_visitor_chat', { first_message: firstMessage })
  if (error || !data) {
    console.warn('Live chat unavailable:', error?.message)
    return { token: null, created: false }
  }
  const token = (data as { token?: string }).token
  if (!token) return { token: null, created: false }
  writeToken(token)
  return { token, created: true }
}

/** Records a message on the thread. Never throws — chat must not break on it. */
export async function sendMessage(text: string, from: 'customer' | 'assistant'): Promise<void> {
  const token = readToken()
  if (!token || !supabase) return
  const { error } = await supabase.rpc('append_visitor_message', { token, body: text, sender: from })
  if (error) console.warn('Message not recorded:', error.message)
}

/** Everything on the thread, including anything staff have replied. */
export async function fetchMessages(): Promise<VisitorMessage[]> {
  const token = readToken()
  if (!token || !supabase) return []
  const { data, error } = await supabase.rpc('fetch_visitor_messages', { token })
  if (error || !Array.isArray(data)) return []
  return data as VisitorMessage[]
}

/** Attaches the thread to the lead it produced, once one is submitted. */
export async function linkToLead(leadId: string, subject: string): Promise<void> {
  const token = readToken()
  if (!token || !supabase) return
  const { error } = await supabase.rpc('link_visitor_chat_to_lead', {
    token,
    lead: leadId,
    new_subject: subject,
  })
  if (error) console.warn('Chat not linked to the request:', error.message)
}
