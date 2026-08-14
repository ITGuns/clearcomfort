/**
 * submit-lead — the only path by which a website visitor can create a lead.
 *
 * The browser never writes to the database directly: the anon key has no
 * insert policy (see 0001_init.sql). This function runs server-side with the
 * service-role key, validates the payload, and inserts the row — so spam and
 * tampering are filtered here rather than trusted from the client.
 *
 * Optional: set RESEND_API_KEY and NOTIFY_EMAIL to also get an email per lead.
 *
 * Deploy:  supabase functions deploy submit-lead --no-verify-jwt
 *   (--no-verify-jwt because website visitors are anonymous by definition)
 */

import { createClient } from 'jsr:@supabase/supabase-js@2'

const ALLOWED_ORIGINS = (Deno.env.get('ALLOWED_ORIGINS') ?? '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

function corsHeaders(origin: string | null): Record<string, string> {
  // Echo the origin only when it is on the allow-list; otherwise fall back to
  // the first configured origin so a stray site cannot use this endpoint.
  const allowed =
    origin && (ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes(origin))
      ? origin
      : (ALLOWED_ORIGINS[0] ?? '*')
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Headers': 'content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  }
}

const SERVICES = new Set([
  'HVAC Repair',
  'HVAC Maintenance',
  'HVAC Installation',
  'Plumbing Repair',
  'Water Heater Repair',
  'Water Filtration',
  'Backflow Services',
  'Crawl Space Services',
  'General Inquiry',
])

const SOURCES = new Set(['website_form', 'chat_assistant'])

interface Payload {
  name?: string
  email?: string
  phone?: string
  service?: string
  propertyType?: string
  description?: string
  preferredTime?: string
  source?: string
  /** Honeypot — real users never fill this. */
  company?: string
}

function clean(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

Deno.serve(async (req) => {
  const cors = corsHeaders(req.headers.get('origin'))

  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...cors, 'Content-Type': 'application/json' },
    })
  }

  let body: Payload
  try {
    body = await req.json()
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400,
      headers: { ...cors, 'Content-Type': 'application/json' },
    })
  }

  // Silently accept and drop obvious bots so they don't retry.
  if (clean(body.company, 100)) {
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...cors, 'Content-Type': 'application/json' },
    })
  }

  const name = clean(body.name, 120)
  const email = clean(body.email, 200)
  const phone = clean(body.phone, 40)
  const service = clean(body.service, 80)

  const errors: string[] = []
  if (name.length < 2) errors.push('name')
  if (!/^[\d\s()+.-]{7,}$/.test(phone)) errors.push('phone')
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('email')
  if (!SERVICES.has(service)) errors.push('service')

  if (errors.length) {
    return new Response(JSON.stringify({ error: 'Validation failed', fields: errors }), {
      status: 422,
      headers: { ...cors, 'Content-Type': 'application/json' },
    })
  }

  const propertyType = body.propertyType === 'residential' || body.propertyType === 'commercial' ? body.propertyType : null
  const source = SOURCES.has(clean(body.source, 40)) ? clean(body.source, 40) : 'website_form'

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false } },
  )

  const now = new Date().toISOString()
  const { data, error } = await supabase
    .from('leads')
    .insert({
      name,
      email,
      phone,
      service,
      property_type: propertyType,
      description: clean(body.description, 2000),
      preferred_time: clean(body.preferredTime, 120),
      source,
      status: 'new',
      activity: [{ at: now, text: `Lead created from ${source.replace(/_/g, ' ')}` }],
    })
    .select('id')
    .single()

  if (error) {
    console.error('lead insert failed', error)
    return new Response(JSON.stringify({ error: 'Could not save request' }), {
      status: 500,
      headers: { ...cors, 'Content-Type': 'application/json' },
    })
  }

  // Optional email notification. A failure here must NOT fail the request —
  // the lead is already safely stored.
  const resendKey = Deno.env.get('RESEND_API_KEY')
  const notify = Deno.env.get('NOTIFY_EMAIL')
  if (resendKey && notify) {
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: Deno.env.get('NOTIFY_FROM') ?? 'Clear Comfort Website <onboarding@resend.dev>',
          to: [notify],
          reply_to: email || undefined,
          subject: `New ${service} request from ${name}`,
          text: [
            `Name: ${name}`,
            `Phone: ${phone}`,
            `Email: ${email || '—'}`,
            `Service: ${service}`,
            `Property: ${propertyType ?? '—'}`,
            `Preferred time: ${clean(body.preferredTime, 120) || '—'}`,
            '',
            clean(body.description, 2000) || '(no details given)',
            '',
            `Received ${now}`,
          ].join('\n'),
        }),
      })
    } catch (err) {
      console.error('notification email failed (lead was still saved)', err)
    }
  }

  return new Response(JSON.stringify({ ok: true, id: data.id }), {
    status: 200,
    headers: { ...cors, 'Content-Type': 'application/json' },
  })
})
