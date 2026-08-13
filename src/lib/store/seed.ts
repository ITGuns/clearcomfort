import type {
  Appointment,
  AutomationRule,
  ContentItem,
  Conversation,
  Lead,
  MissedCallConfig,
  Opportunity,
  ReviewRequest,
} from '../types'
import { POSTS } from '../content/posts'

/**
 * DEMO SEED DATA — every record here carries `demo: true` and is labeled in
 * the UI. It exists so the dashboard is explorable before a real backend,
 * phone system, or form pipeline is connected. "Reset demo data" in Settings
 * restores this seed.
 */

const day = 24 * 60 * 60 * 1000

function ago(days: number, hours = 0): string {
  return new Date(Date.now() - days * day - hours * 3600 * 1000).toISOString()
}

function ahead(days: number): string {
  return new Date(Date.now() + days * day).toISOString().slice(0, 10)
}

const DEMO_LEADS: Lead[] = [
  {
    id: 'lead_demo_01',
    name: 'Jordan Bailey',
    email: 'jordan.b@example.com',
    phone: '(919) 555-0142',
    service: 'HVAC Repair',
    propertyType: 'residential',
    description: 'AC blowing warm air since yesterday afternoon. Upstairs unit.',
    preferredTime: 'Weekday mornings',
    source: 'website_form',
    status: 'new',
    assignedTo: null,
    tags: ['urgent'],
    notes: [],
    activity: [{ at: ago(0, 3), text: 'Lead created from website form (demo)' }],
    createdAt: ago(0, 3),
    updatedAt: ago(0, 3),
    demo: true,
  },
  {
    id: 'lead_demo_02',
    name: 'Priya Raman',
    email: 'priya.r@example.com',
    phone: '(919) 555-0187',
    service: 'Water Heater Repair',
    propertyType: 'residential',
    description: 'Water heater making popping noises, water not staying hot.',
    preferredTime: 'Any weekday',
    source: 'missed_call_textback',
    status: 'contacted',
    assignedTo: 'Russell',
    tags: [],
    notes: [{ at: ago(1), text: 'Texted back within 5 minutes — wants a call after 5pm.' }],
    activity: [
      { at: ago(1, 2), text: 'Missed call captured; automated text sent (demo)' },
      { at: ago(1), text: 'Status changed to contacted' },
    ],
    createdAt: ago(1, 2),
    updatedAt: ago(1),
    demo: true,
  },
  {
    id: 'lead_demo_03',
    name: 'Tom Whitfield',
    email: 'tom.w@example.com',
    phone: '(919) 555-0119',
    service: 'Water Filtration',
    propertyType: 'residential',
    description: 'Interested in whole-house filtration; on well water.',
    preferredTime: 'Saturday',
    source: 'chat_assistant',
    status: 'qualified',
    assignedTo: 'Spencer',
    tags: ['well water'],
    notes: [{ at: ago(2), text: 'UV purifier likely a fit — needs water assessment.' }],
    activity: [
      { at: ago(3), text: 'Lead captured by comfort assistant (demo)' },
      { at: ago(2), text: 'Status changed to qualified' },
    ],
    createdAt: ago(3),
    updatedAt: ago(2),
    demo: true,
  },
  {
    id: 'lead_demo_04',
    name: 'Angela Moore',
    email: 'angela.m@example.com',
    phone: '(919) 555-0165',
    service: 'Plumbing Repair',
    propertyType: 'commercial',
    description: 'Restaurant — recurring clog in kitchen drain line.',
    preferredTime: 'Before 10am',
    source: 'google',
    status: 'appointment_confirmed',
    assignedTo: 'Russell',
    tags: ['commercial'],
    notes: [],
    activity: [
      { at: ago(5), text: 'Lead created from Google listing (demo)' },
      { at: ago(4), text: 'Appointment confirmed' },
    ],
    createdAt: ago(5),
    updatedAt: ago(4),
    demo: true,
  },
  {
    id: 'lead_demo_05',
    name: 'Derek Chen',
    email: 'derek.c@example.com',
    phone: '(919) 555-0133',
    service: 'HVAC Maintenance',
    propertyType: 'residential',
    description: 'Wants the 6-C maintenance plan before summer.',
    preferredTime: 'Flexible',
    source: 'referral',
    status: 'in_progress',
    assignedTo: 'Spencer',
    tags: ['maintenance plan'],
    notes: [],
    activity: [{ at: ago(7), text: 'Referred by existing customer (demo)' }],
    createdAt: ago(7),
    updatedAt: ago(1),
    demo: true,
  },
  {
    id: 'lead_demo_06',
    name: 'Maria Sandoval',
    email: 'maria.s@example.com',
    phone: '(919) 555-0178',
    service: 'Crawl Space Services',
    propertyType: 'residential',
    description: 'Musty smell downstairs; interested in encapsulation quote.',
    preferredTime: 'Weekday afternoons',
    source: 'website_form',
    status: 'completed',
    assignedTo: 'Russell',
    tags: [],
    notes: [{ at: ago(9), text: 'Vapor barrier + dehumidifier installed.' }],
    activity: [
      { at: ago(14), text: 'Lead created from website form (demo)' },
      { at: ago(9), text: 'Job completed' },
    ],
    createdAt: ago(14),
    updatedAt: ago(9),
    demo: true,
  },
  {
    id: 'lead_demo_07',
    name: 'Sam Okafor',
    email: 'sam.o@example.com',
    phone: '(919) 555-0102',
    service: 'HVAC Installation',
    propertyType: 'residential',
    description: 'Full system change-out for 15-year-old unit.',
    preferredTime: 'Next week',
    source: 'phone_call',
    status: 'won',
    assignedTo: 'Russell',
    tags: ['install'],
    notes: [],
    activity: [
      { at: ago(18), text: 'Lead created from phone call (demo)' },
      { at: ago(10), text: 'Estimate accepted — marked won' },
    ],
    createdAt: ago(18),
    updatedAt: ago(10),
    demo: true,
  },
  {
    id: 'lead_demo_08',
    name: 'Beth Kowalski',
    email: 'beth.k@example.com',
    phone: '(919) 555-0156',
    service: 'Backflow Services',
    propertyType: 'commercial',
    description: 'Annual backflow test for office building.',
    preferredTime: 'Any',
    source: 'website_form',
    status: 'review_requested',
    assignedTo: 'Spencer',
    tags: ['annual'],
    notes: [],
    activity: [
      { at: ago(21), text: 'Lead created from website form (demo)' },
      { at: ago(6), text: 'Review request sent' },
    ],
    createdAt: ago(21),
    updatedAt: ago(6),
    demo: true,
  },
  {
    id: 'lead_demo_09',
    name: 'Ray Delgado',
    email: 'ray.d@example.com',
    phone: '(919) 555-0191',
    service: 'Plumbing Repair',
    propertyType: 'residential',
    description: 'Got another quote; went with a family friend.',
    preferredTime: '—',
    source: 'facebook',
    status: 'lost',
    assignedTo: null,
    tags: [],
    notes: [{ at: ago(12), text: 'Chose another provider — keep for re-engagement.' }],
    activity: [{ at: ago(16), text: 'Lead created from Facebook (demo)' }],
    createdAt: ago(16),
    updatedAt: ago(12),
    demo: true,
  },
  {
    id: 'lead_demo_10',
    name: 'Nina Petrov',
    email: 'nina.p@example.com',
    phone: '(919) 555-0148',
    service: 'HVAC Repair',
    propertyType: 'residential',
    description: 'Heat pump icing over. Requested Saturday morning slot.',
    preferredTime: 'Saturday morning',
    source: 'website_form',
    status: 'appointment_requested',
    assignedTo: null,
    tags: [],
    notes: [],
    activity: [{ at: ago(0, 26), text: 'Lead created from website form (demo)' }],
    createdAt: ago(0, 26),
    updatedAt: ago(0, 26),
    demo: true,
  },
]

const DEMO_OPPORTUNITIES: Opportunity[] = [
  { id: 'opp_demo_01', leadId: 'lead_demo_07', service: 'HVAC Installation', stage: 'won', value: 8400, probability: 100, notes: 'Full change-out, installed.', nextAction: 'Post-install check-in', demo: true },
  { id: 'opp_demo_02', leadId: 'lead_demo_04', service: 'Plumbing Repair', stage: 'scheduled', value: 950, probability: 90, notes: 'Commercial drain line.', nextAction: 'Complete job Thursday', demo: true },
  { id: 'opp_demo_03', leadId: 'lead_demo_03', service: 'Water Filtration', stage: 'estimate_sent', value: 2600, probability: 55, notes: 'Whole-house + UV option quoted.', nextAction: 'Follow up on estimate', demo: true },
  { id: 'opp_demo_04', leadId: 'lead_demo_05', service: 'HVAC Maintenance', stage: 'negotiating', value: 420, probability: 70, notes: '6-C plan, two systems.', nextAction: 'Confirm plan tier', demo: true },
  { id: 'opp_demo_05', leadId: 'lead_demo_09', service: 'Plumbing Repair', stage: 'lost', value: 380, probability: 0, notes: 'Went with another provider.', nextAction: 'Re-engage next season', demo: true },
  { id: 'opp_demo_06', leadId: 'lead_demo_01', service: 'HVAC Repair', stage: 'new', value: 350, probability: 40, notes: 'Diagnosis visit needed.', nextAction: 'Schedule diagnostic', demo: true },
]

const DEMO_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv_demo_01',
    leadId: 'lead_demo_02',
    channel: 'sms',
    subject: 'Missed-call text-back',
    status: 'open',
    createdAt: ago(1, 2),
    demo: true,
    messages: [
      { at: ago(1, 2), from: 'system', text: 'Missed call from (919) 555-0187 — automated text-back sent.' },
      { at: ago(1, 2), from: 'business', text: 'Hi! This is Clear Comfort Plumbing, Heating & Cooling. We noticed we missed your call. How can we help?' },
      { at: ago(1, 1), from: 'customer', text: 'Hi — my water heater is making popping noises and the water isn’t staying hot.' },
      { at: ago(1), from: 'business', text: 'Sorry to hear that! We can take a look. Does a weekday evening call work to get you scheduled?' },
    ],
  },
  {
    id: 'conv_demo_02',
    leadId: 'lead_demo_03',
    channel: 'chat',
    subject: 'Comfort assistant — water filtration',
    status: 'closed',
    createdAt: ago(3),
    demo: true,
    messages: [
      { at: ago(3), from: 'customer', text: 'We just moved to a house on well water. What filtration do you recommend?' },
      { at: ago(3), from: 'assistant', text: 'For well water, a UV water purifier is a must, often paired with whole-house filtration. I can’t assess your specific water from here, but our team offers an assessment and will recommend the right setup. Want to share your contact info?' },
      { at: ago(3), from: 'customer', text: 'Sure — Tom Whitfield, (919) 555-0119, tom.w@example.com. Saturdays work best.' },
      { at: ago(3), from: 'assistant', text: 'Thanks Tom! Your request is in — the team will reach out to set up a water assessment.' },
    ],
  },
  {
    id: 'conv_demo_03',
    leadId: 'lead_demo_01',
    channel: 'email',
    subject: 'Inquiry confirmation',
    status: 'open',
    createdAt: ago(0, 3),
    demo: true,
    messages: [
      { at: ago(0, 3), from: 'system', text: 'Automated confirmation queued (no email provider connected — demo).' },
      { at: ago(0, 3), from: 'business', text: 'Thanks for reaching out about your AC, Jordan. We received your request and will contact you shortly to confirm a visit.' },
    ],
  },
]

const DEMO_REVIEWS: ReviewRequest[] = [
  { id: 'rev_demo_01', leadId: 'lead_demo_08', customerName: 'Beth Kowalski', platform: 'google', status: 'sent', sentAt: ago(6), completedAt: null, demo: true },
  { id: 'rev_demo_02', leadId: 'lead_demo_06', customerName: 'Maria Sandoval', platform: 'google', status: 'completed', sentAt: ago(8), completedAt: ago(7), demo: true },
  // Sam's install finished ~10 days ago; his request was sent afterwards and needs a nudge.
  { id: 'rev_demo_03', leadId: 'lead_demo_07', customerName: 'Sam Okafor', platform: 'facebook', status: 'reminder_needed', sentAt: ago(9), completedAt: null, demo: true },
  { id: 'rev_demo_04', leadId: 'lead_demo_05', customerName: 'Derek Chen', platform: 'google', status: 'not_requested', sentAt: null, completedAt: null, demo: true },
]

const DEMO_APPOINTMENTS: Appointment[] = [
  { id: 'appt_demo_01', leadId: 'lead_demo_04', customerName: 'Angela Moore', service: 'Plumbing Repair', requestedDate: ahead(1), requestedTime: '8:00–10:00 AM', status: 'confirmed', demo: true },
  { id: 'appt_demo_02', leadId: 'lead_demo_10', customerName: 'Nina Petrov', service: 'HVAC Repair', requestedDate: ahead(2), requestedTime: '9:00–11:00 AM', status: 'requested', demo: true },
  { id: 'appt_demo_03', leadId: 'lead_demo_05', customerName: 'Derek Chen', service: 'HVAC Maintenance', requestedDate: ahead(4), requestedTime: '1:00–3:00 PM', status: 'requested', demo: true },
  { id: 'appt_demo_04', leadId: 'lead_demo_06', customerName: 'Maria Sandoval', service: 'Crawl Space Services', requestedDate: ago(9).slice(0, 10), requestedTime: '10:00 AM', status: 'completed', demo: true },
]

const DEMO_CONTENT: ContentItem[] = [
  ...POSTS.map((p, i) => ({
    id: `content_post_${i}`,
    title: p.title,
    slug: p.slug,
    type: 'blog' as const,
    status: 'published' as const,
    seoTitle: `${p.title} | Clear Comfort Plumbing, Heating & Cooling`,
    metaDescription: p.metaDescription,
    publishedAt: ago(30 + i * 30),
    demo: false,
  })),
  {
    id: 'content_draft_01',
    title: 'Fall Furnace Prep: A Triangle Homeowner’s Guide',
    slug: 'fall-furnace-prep-triangle-homeowners-guide',
    type: 'blog',
    status: 'draft',
    seoTitle: 'Fall Furnace Prep Guide | Clear Comfort',
    metaDescription: 'Draft — not yet published.',
    publishedAt: null,
    demo: true,
  },
  {
    id: 'content_draft_02',
    title: 'Seasonal Maintenance Reminder Campaign',
    slug: 'seasonal-maintenance-promo',
    type: 'promo',
    status: 'scheduled',
    seoTitle: 'Seasonal Maintenance | Clear Comfort',
    metaDescription: 'Scheduled promo content (demo).',
    publishedAt: ahead(7),
    demo: true,
  },
]

const DEMO_AUTOMATIONS: AutomationRule[] = [
  {
    id: 'auto_01',
    name: 'Inquiry confirmation',
    trigger: 'Lead submits any form',
    channel: 'email',
    delay: 'Immediately',
    template:
      'Thanks for reaching out to Clear Comfort Plumbing, Heating & Cooling! We received your request and will contact you shortly. Need us sooner? Call or text (919) 616-4625.',
    enabled: true,
    requiresIntegration: true,
  },
  {
    id: 'auto_02',
    name: 'Missed-call text-back',
    trigger: 'Incoming call not answered',
    channel: 'sms',
    delay: 'Within 1 minute',
    template: 'Hi! This is Clear Comfort Plumbing, Heating & Cooling. We noticed we missed your call. How can we help?',
    enabled: true,
    requiresIntegration: true,
  },
  {
    id: 'auto_03',
    name: 'Uncontacted lead reminder',
    trigger: 'Lead still “new” after 4 business hours',
    channel: 'email',
    delay: '4 hours',
    template: 'Internal alert: a lead has not been contacted yet. Follow up promptly to keep response times strong.',
    enabled: true,
    requiresIntegration: true,
  },
  {
    id: 'auto_04',
    name: 'Appointment reminder',
    trigger: 'Confirmed appointment approaching',
    channel: 'sms',
    delay: '24 hours before',
    template:
      'Reminder from Clear Comfort: your service visit is scheduled for tomorrow. Reply here or call (919) 616-4625 if anything changes.',
    enabled: true,
    requiresIntegration: true,
  },
  {
    id: 'auto_05',
    name: 'Post-service thank you',
    trigger: 'Job marked completed',
    channel: 'email',
    delay: '2 hours after completion',
    template:
      'Thank you for choosing Clear Comfort Plumbing, Heating & Cooling! If anything doesn’t seem right, reply to this message and we’ll make it right.',
    enabled: true,
    requiresIntegration: true,
  },
  {
    id: 'auto_06',
    name: 'Review request',
    trigger: 'Job completed + 1 day',
    channel: 'sms',
    delay: '1 day after completion',
    template:
      'Hi {name} — thanks again for choosing Clear Comfort! If you were happy with our work, would you mind leaving us a quick review? {review_link}',
    enabled: false,
    requiresIntegration: true,
  },
  {
    id: 'auto_07',
    name: 'Re-engagement',
    trigger: 'Open opportunity inactive for 14 days',
    channel: 'email',
    delay: '14 days of inactivity',
    template:
      'Hi {name}, just checking in on your {service} estimate from Clear Comfort. Questions? We’re happy to help — call or text (919) 616-4625.',
    enabled: false,
    requiresIntegration: true,
  },
]

export const DEFAULT_MISSED_CALL_CONFIG: MissedCallConfig = {
  enabled: true,
  replyTemplate: 'Hi! This is Clear Comfort Plumbing, Heating & Cooling. We noticed we missed your call. How can we help?',
  delaySeconds: 30,
  businessHoursOnly: false,
}

let seeding = false

/**
 * Installs only the pieces that are configuration rather than CRM records —
 * automation rules, the content registry and the missed-call defaults — and
 * leaves every customer-record collection empty.
 *
 * Used by "Clear all data" so the dashboard starts blank for testing the real
 * capture flows while the automation and content features remain exercisable.
 */
export function seedConfigOnly() {
  try {
    const put = (key: string, value: unknown) => localStorage.setItem(`cc_data_${key}`, JSON.stringify(value))
    put('leads', [])
    put('opportunities', [])
    put('conversations', [])
    put('reviews', [])
    put('appointments', [])
    put('content', DEMO_CONTENT.filter((c) => !c.demo))
    put('automations', DEMO_AUTOMATIONS)
    put('config_missedCall', DEFAULT_MISSED_CALL_CONFIG)
  } catch {
    /* storage unavailable */
  }
}

export function seedIfEmpty() {
  if (seeding) return
  try {
    if (localStorage.getItem('cc_seeded')) return
    seeding = true
    const put = (key: string, value: unknown) => localStorage.setItem(`cc_data_${key}`, JSON.stringify(value))
    put('leads', DEMO_LEADS)
    put('opportunities', DEMO_OPPORTUNITIES)
    put('conversations', DEMO_CONVERSATIONS)
    put('reviews', DEMO_REVIEWS)
    put('appointments', DEMO_APPOINTMENTS)
    put('content', DEMO_CONTENT)
    put('automations', DEMO_AUTOMATIONS)
    put('config_missedCall', DEFAULT_MISSED_CALL_CONFIG)
    localStorage.setItem('cc_seeded', new Date().toISOString())
  } catch {
    /* storage unavailable */
  } finally {
    seeding = false
  }
}
