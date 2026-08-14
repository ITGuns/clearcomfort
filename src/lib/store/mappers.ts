import type {
  Appointment,
  ContentItem,
  Conversation,
  Lead,
  Opportunity,
  ReviewRequest,
  AutomationRule,
} from '../types'
import type { CollectionKey } from './db'

/**
 * Postgres uses snake_case; the app's types are camelCase. These mappers are
 * the single place that translation happens, so neither side has to bend.
 */

type Row = Record<string, unknown>

const s = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback)
const n = (v: unknown, fallback = 0): number => (v == null ? fallback : Number(v))
const b = (v: unknown, fallback = false): boolean => (typeof v === 'boolean' ? v : fallback)
const arr = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : [])

/** Table name in Postgres for each collection. */
export const TABLES: Record<CollectionKey, string> = {
  leads: 'leads',
  opportunities: 'opportunities',
  conversations: 'conversations',
  reviews: 'review_requests',
  appointments: 'appointments',
  content: 'content_items',
  automations: 'automations',
}

/** Column used for the default newest-first ordering. */
export const ORDER_COLUMN: Record<CollectionKey, string> = {
  leads: 'created_at',
  opportunities: 'created_at',
  conversations: 'created_at',
  reviews: 'created_at',
  appointments: 'requested_date',
  content: 'created_at',
  automations: 'created_at',
}

/* ---------------------------------------------------------------- row → app */

const fromRow: Record<CollectionKey, (r: Row) => { id: string }> = {
  leads: (r): Lead => ({
    id: s(r.id),
    name: s(r.name),
    email: s(r.email),
    phone: s(r.phone),
    service: s(r.service),
    propertyType: (r.property_type as Lead['propertyType']) ?? null,
    description: s(r.description),
    preferredTime: s(r.preferred_time),
    source: (r.source as Lead['source']) ?? 'website_form',
    status: (r.status as Lead['status']) ?? 'new',
    assignedTo: (r.assigned_to as string | null) ?? null,
    tags: arr<string>(r.tags),
    notes: arr<Lead['notes'][number]>(r.notes),
    activity: arr<Lead['activity'][number]>(r.activity),
    createdAt: s(r.created_at),
    updatedAt: s(r.updated_at),
  }),

  opportunities: (r): Opportunity => ({
    id: s(r.id),
    leadId: s(r.lead_id),
    service: s(r.service),
    stage: (r.stage as Opportunity['stage']) ?? 'new',
    value: n(r.value),
    probability: n(r.probability),
    notes: s(r.notes),
    nextAction: s(r.next_action),
  }),

  conversations: (r): Conversation => ({
    id: s(r.id),
    leadId: (r.lead_id as string | null) ?? null,
    channel: (r.channel as Conversation['channel']) ?? 'chat',
    subject: s(r.subject),
    messages: arr<Conversation['messages'][number]>(r.messages),
    status: (r.status as Conversation['status']) ?? 'open',
    createdAt: s(r.created_at),
  }),

  reviews: (r): ReviewRequest => ({
    id: s(r.id),
    leadId: s(r.lead_id),
    customerName: s(r.customer_name),
    platform: (r.platform as ReviewRequest['platform']) ?? 'google',
    status: (r.status as ReviewRequest['status']) ?? 'not_requested',
    sentAt: (r.sent_at as string | null) ?? null,
    completedAt: (r.completed_at as string | null) ?? null,
  }),

  appointments: (r): Appointment => ({
    id: s(r.id),
    leadId: s(r.lead_id),
    customerName: s(r.customer_name),
    service: s(r.service),
    requestedDate: s(r.requested_date),
    requestedTime: s(r.requested_time),
    status: (r.status as Appointment['status']) ?? 'requested',
  }),

  content: (r): ContentItem => ({
    id: s(r.id),
    title: s(r.title),
    slug: s(r.slug),
    type: (r.type as ContentItem['type']) ?? 'blog',
    status: (r.status as ContentItem['status']) ?? 'draft',
    seoTitle: s(r.seo_title),
    metaDescription: s(r.meta_description),
    publishedAt: (r.published_at as string | null) ?? null,
  }),

  automations: (r): AutomationRule => ({
    id: s(r.id),
    name: s(r.name),
    trigger: s(r.trigger),
    channel: (r.channel as AutomationRule['channel']) ?? 'email',
    delay: s(r.delay),
    template: s(r.template),
    enabled: b(r.enabled),
    requiresIntegration: b(r.requires_integration, true),
  }),
}

/* ---------------------------------------------------------------- app → row */

const toRow: Record<CollectionKey, (item: never) => Row> = {
  leads: (l: Lead) => ({
    id: l.id,
    name: l.name,
    email: l.email,
    phone: l.phone,
    service: l.service,
    property_type: l.propertyType,
    description: l.description,
    preferred_time: l.preferredTime,
    source: l.source,
    status: l.status,
    assigned_to: l.assignedTo,
    tags: l.tags,
    notes: l.notes,
    activity: l.activity,
  }),

  opportunities: (o: Opportunity) => ({
    id: o.id,
    lead_id: o.leadId || null,
    service: o.service,
    stage: o.stage,
    value: o.value,
    probability: o.probability,
    notes: o.notes,
    next_action: o.nextAction,
  }),

  conversations: (c: Conversation) => ({
    id: c.id,
    lead_id: c.leadId,
    channel: c.channel,
    subject: c.subject,
    messages: c.messages,
    status: c.status,
  }),

  reviews: (r: ReviewRequest) => ({
    id: r.id,
    lead_id: r.leadId || null,
    customer_name: r.customerName,
    platform: r.platform,
    status: r.status,
    sent_at: r.sentAt,
    completed_at: r.completedAt,
  }),

  appointments: (a: Appointment) => ({
    id: a.id,
    lead_id: a.leadId || null,
    customer_name: a.customerName,
    service: a.service,
    requested_date: a.requestedDate || null,
    requested_time: a.requestedTime,
    status: a.status,
  }),

  content: (c: ContentItem) => ({
    id: c.id,
    title: c.title,
    slug: c.slug,
    type: c.type,
    status: c.status,
    seo_title: c.seoTitle,
    meta_description: c.metaDescription,
    published_at: c.publishedAt,
  }),

  automations: (a: AutomationRule) => ({
    id: a.id,
    name: a.name,
    trigger: a.trigger,
    channel: a.channel,
    delay: a.delay,
    template: a.template,
    enabled: a.enabled,
    requires_integration: a.requiresIntegration,
  }),
} as Record<CollectionKey, (item: never) => Row>

export function rowToItem<T extends { id: string }>(key: CollectionKey, row: Row): T {
  return fromRow[key](row) as T
}

export function itemToRow<T extends { id: string }>(key: CollectionKey, item: T): Row {
  return (toRow[key] as (i: T) => Row)(item)
}

/**
 * Locally-generated ids are prefixed strings (`lead_abc123`), but Postgres
 * expects a uuid. Anything that isn't a uuid is dropped so the database
 * generates one.
 */
export function normaliseId(row: Row): Row {
  const id = row.id
  const isUuid = typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
  if (isUuid) return row
  const { id: _drop, ...rest } = row
  return rest
}
