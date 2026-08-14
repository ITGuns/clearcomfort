import type { Conversation, Lead, LeadSource } from '../types'
import { db, newId } from './db'
import { track } from '../analytics'
import { BUSINESS } from '../constants'
import { ADMIN_ENABLED, LEAD_DELIVERY_ENABLED, LEAD_ENDPOINT, USE_NETLIFY_FORMS } from '../config'
import { supabase } from '../supabase'

export interface NewLeadInput {
  name: string
  email: string
  phone: string
  service: string
  propertyType?: 'residential' | 'commercial' | null
  description?: string
  preferredTime?: string
  source: LeadSource
}

/**
 * newId() falls back to a prefixed string when crypto.randomUUID is missing
 * (very old browsers, non-secure contexts). Postgres would reject that as a
 * uuid, so ids are only sent when they really are one.
 */
const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)

/** Outcome of trying to deliver a request to the business. */
export type DeliveryResult =
  /** Delivered to the configured endpoint — the business will receive it. */
  | { status: 'delivered' }
  /** No endpoint is configured, so nothing was sent anywhere. */
  | { status: 'not-configured' }
  /** An endpoint is configured but the request failed (offline, 500, CORS…). */
  | { status: 'failed'; error: string }

/**
 * Sends a service request to the configured destination.
 *
 * Supports two zero-backend options plus any custom endpoint:
 *  - Netlify Forms  (VITE_NETLIFY_FORMS=true) — posts form-encoded data to the
 *    site itself; Netlify captures the submission and emails it.
 *  - JSON endpoint  (VITE_LEAD_ENDPOINT)      — Formspree, Basin, Web3Forms,
 *    a serverless function, or your own API.
 *
 * Returns how it went so the UI can tell the visitor the truth rather than
 * assuming success.
 */
export async function deliverLead(lead: Lead): Promise<DeliveryResult> {
  if (!LEAD_DELIVERY_ENABLED) return { status: 'not-configured' }

  const payload = {
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    service: lead.service,
    propertyType: lead.propertyType ?? '',
    description: lead.description,
    preferredTime: lead.preferredTime,
    source: lead.source,
    submittedAt: lead.createdAt,
    // Helps the recipient reply without opening a dashboard.
    _subject: `New ${lead.service} request from ${lead.name}`,
  }

  try {
    // Preferred route: straight into the database. RLS lets an anonymous
    // visitor INSERT a clean lead and nothing else (migration 0002).
    if (supabase) {
      const { error } = await supabase.from('leads').insert({
        // Send our own id rather than letting Postgres mint one. anon has INSERT
        // but no SELECT on leads (by design — nobody should be able to read
        // customer records back out), so the generated id could never be read
        // back, and the chat transcript that references this lead would point at
        // an id that does not exist. Supplying it keeps the two joined.
        ...(isUuid(lead.id) ? { id: lead.id } : {}),
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        service: lead.service,
        property_type: lead.propertyType,
        description: lead.description,
        preferred_time: lead.preferredTime,
        source: lead.source === 'chat_assistant' ? 'chat_assistant' : 'website_form',
        status: 'new',
      })
      if (error) return { status: 'failed', error: error.message }
      return { status: 'delivered' }
    }

    if (USE_NETLIFY_FORMS) {
      const body = new URLSearchParams({ 'form-name': 'service-request', ...payload } as Record<string, string>)
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      })
      if (!res.ok) return { status: 'failed', error: `Netlify Forms responded ${res.status}` }
      return { status: 'delivered' }
    }

    const res = await fetch(LEAD_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) return { status: 'failed', error: `Endpoint responded ${res.status}` }
    return { status: 'delivered' }
  } catch (err) {
    return { status: 'failed', error: err instanceof Error ? err.message : 'Network error' }
  }
}

/** A mailto: link carrying the request, used as a fallback when delivery fails. */
export function mailtoFallback(lead: Lead): string {
  const body = [
    `Name: ${lead.name}`,
    `Phone: ${lead.phone}`,
    `Email: ${lead.email}`,
    `Service: ${lead.service}`,
    lead.propertyType ? `Property: ${lead.propertyType}` : '',
    lead.preferredTime ? `Preferred time: ${lead.preferredTime}` : '',
    '',
    lead.description || '',
  ]
    .filter(Boolean)
    .join('\n')
  return `mailto:${BUSINESS.email}?subject=${encodeURIComponent(`${lead.service} request — ${lead.name}`)}&body=${encodeURIComponent(body)}`
}

/**
 * Creates a lead record from any public-site form or the comfort assistant.
 *
 * PRIVACY: the record is only persisted when the staff dashboard is part of
 * this build. On a public deployment there is nothing to read it, so writing a
 * customer's name, phone, email and problem description into their own
 * browser's storage would be pure downside — the next person on a shared or
 * public computer could read it. There, the record stays in memory just long
 * enough to be delivered.
 */
export function createLead(input: NewLeadInput): Lead {
  const now = new Date().toISOString()
  const lead: Lead = {
    id: newId('lead'),
    name: input.name.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    service: input.service,
    propertyType: input.propertyType ?? null,
    description: input.description?.trim() ?? '',
    preferredTime: input.preferredTime?.trim() ?? '',
    source: input.source,
    status: 'new',
    assignedTo: null,
    tags: [],
    notes: [],
    activity: [{ at: now, text: `Lead created from ${input.source.replace(/_/g, ' ')}` }],
    createdAt: now,
    updatedAt: now,
  }
  if (ADMIN_ENABLED) db.upsert('leads', lead)
  track('lead_created', { service: input.service, source: input.source })
  return lead
}

/**
 * Saves a chat transcript alongside its lead, so staff can see what the
 * customer actually described rather than just the resulting request.
 *
 * MUST be called after deliverLead() succeeds: the row is only accepted when
 * the lead it references already exists (migration 0005), which is what stops
 * this public-writable table from collecting free-floating rows.
 *
 * Writes straight through Supabase rather than db.upsert() — that path is the
 * staff dashboard's cache, and on the public site it both fails RLS in a way
 * nothing observes and keeps a customer's transcript in their own browser.
 */
export async function attachConversation(
  lead: Lead,
  subject: string,
  messages: Conversation['messages'],
): Promise<Conversation> {
  const conversation: Conversation = {
    id: newId('conv'),
    leadId: lead.id,
    channel: 'chat',
    subject,
    messages,
    status: 'open',
    createdAt: new Date().toISOString(),
  }

  if (supabase && isUuid(lead.id)) {
    const { error } = await supabase.from('conversations').insert({
      ...(isUuid(conversation.id) ? { id: conversation.id } : {}),
      lead_id: lead.id,
      channel: 'chat',
      subject,
      messages,
      status: 'open',
    })
    // A lost transcript must never break the visitor's request — the lead is
    // already delivered by this point, which is the part that matters.
    if (error) console.warn('Chat transcript was not saved:', error.message)
  } else if (ADMIN_ENABLED) {
    db.upsert('conversations', conversation)
  }
  return conversation
}

/** Basic client-side validation shared by the lead forms. */
export function validateContact(fields: { name: string; phone: string; email: string }): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!fields.name.trim()) errors.name = 'Please enter your name.'
  if (!/^[\d\s()+.-]{7,}$/.test(fields.phone.trim())) errors.phone = 'Please enter a valid phone number.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) errors.email = 'Please enter a valid email address.'
  return errors
}
