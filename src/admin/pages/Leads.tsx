import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, Mail, Phone, Plus, Tag, Trash2 } from 'lucide-react'
import type { Appointment, Conversation, Lead, LeadSource, LeadStatus, Opportunity, ReviewRequest } from '@/lib/types'
import { db, newId, useCollection } from '@/lib/store/db'
import { SERVICE_OPTIONS, TEAM } from '@/lib/constants'
import { Card, DemoBadge, EmptyState, LeadStatusBadge, PageHeader, Table } from '../components'
import { Button } from '@/components/ui/Button'
import { Input, Select, Textarea } from '@/components/ui/Field'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'

const STATUS_LABELS: Record<LeadStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  qualified: 'Qualified',
  appointment_requested: 'Appt requested',
  appointment_confirmed: 'Appt confirmed',
  in_progress: 'In progress',
  completed: 'Completed',
  review_requested: 'Review requested',
  won: 'Won',
  lost: 'Lost',
}

const ALL_STATUSES = Object.keys(STATUS_LABELS) as LeadStatus[]

const SOURCE_LABELS: Record<LeadSource, string> = {
  website_form: 'Website form',
  phone_call: 'Phone call',
  missed_call_textback: 'Missed-call text-back',
  chat_assistant: 'Chat assistant',
  referral: 'Referral',
  google: 'Google',
  facebook: 'Facebook',
}

const ALL_SOURCES = Object.keys(SOURCE_LABELS) as LeadSource[]

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function fmtDateTime(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

function timeAgo(iso: string): string {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return fmtDate(iso)
}

const EMPTY_FORM = { name: '', phone: '', email: '', service: '', description: '' }

export default function Leads() {
  const leads = useCollection<Lead>('leads')
  /**
   * Subscribed so the review de-dupe sees existing requests rather than an
   * empty cache, and so the delete confirmation can name what else will go with
   * the lead — every child table cascades.
   */
  const reviews = useCollection<ReviewRequest>('reviews')
  const opportunities = useCollection<Opportunity>('opportunities')
  const appointments = useCollection<Appointment>('appointments')
  const conversations = useCollection<Conversation>('conversations')
  const toast = useToast()

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all')
  const [sourceFilter, setSourceFilter] = useState<'all' | LeadSource>('all')
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [noteText, setNoteText] = useState('')

  const selected = selectedId ? leads.find((l) => l.id === selectedId) : undefined

  const statusCounts = useMemo(() => {
    const counts = new Map<LeadStatus, number>()
    for (const l of leads) counts.set(l.status, (counts.get(l.status) ?? 0) + 1)
    return counts
  }, [leads])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return [...leads]
      .filter((l) => {
        if (statusFilter !== 'all' && l.status !== statusFilter) return false
        if (sourceFilter !== 'all' && l.source !== sourceFilter) return false
        if (!q) return true
        return [l.name, l.phone, l.email, l.service].some((v) => v.toLowerCase().includes(q))
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }, [leads, search, statusFilter, sourceFilter])

  /** Upsert with a fresh updatedAt and an optional appended activity entry. */
  function patchLead(lead: Lead, changes: Partial<Lead>, activityText?: string) {
    const now = new Date().toISOString()
    db.upsert<Lead>('leads', {
      ...lead,
      ...changes,
      updatedAt: now,
      activity: activityText ? [...lead.activity, { at: now, text: activityText }] : lead.activity,
    })
  }

  function handleAddLead(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const now = new Date().toISOString()
    db.upsert<Lead>('leads', {
      id: newId('lead'),
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      service: form.service,
      propertyType: null,
      description: form.description.trim(),
      preferredTime: '',
      source: 'phone_call',
      status: 'new',
      assignedTo: null,
      tags: [],
      notes: [],
      activity: [{ at: now, text: 'Lead added manually from dashboard' }],
      createdAt: now,
      updatedAt: now,
    })
    setForm(EMPTY_FORM)
    setAddOpen(false)
    toast('Lead added.')
  }

  function handleStatusChange(lead: Lead, next: LeadStatus) {
    if (next === lead.status) return
    patchLead(lead, { status: next }, `Status changed to ${STATUS_LABELS[next]}`)
    if (next === 'review_requested') {
      // `reviews` is read here for de-duping, but this page never subscribed to
      // it — and db.list() returns only what is already cached, never fetching.
      // Land on this page directly and the guard saw an empty list, so the same
      // customer could be queued for a review over and over.
      const existing = reviews.find((r) => r.leadId === lead.id)
      if (!existing) {
        db.upsert<ReviewRequest>('reviews', {
          id: newId('rev'),
          leadId: lead.id,
          customerName: lead.name,
          platform: 'google',
          // NOT 'sent'. Nothing sends anything, and marking it sent made the
          // Reviews page report a message went out — with a timestamp — that
          // never did. It is a reminder to ask, so it starts un-asked.
          status: 'not_requested',
          sentAt: null,
          completedAt: null,
        })
      }
      toast(
        existing
          ? 'Status updated. This customer was already on the Reviews list.'
          : 'Status updated and the customer was added to the Reviews list — ask them yourself from that page, nothing is sent automatically.',
        'info',
      )
    } else {
      toast(`Status updated to ${STATUS_LABELS[next]}.`)
    }
  }

  function handleAssignChange(lead: Lead, member: string) {
    const next = member === 'Unassigned' ? null : member
    if (next === lead.assignedTo) return
    patchLead(lead, { assignedTo: next }, next ? `Assigned to ${next}` : 'Unassigned')
    toast(next ? `Assigned to ${next}.` : 'Lead unassigned.')
  }

  function handleAddNote(lead: Lead) {
    const text = noteText.trim()
    if (!text) return
    const now = new Date().toISOString()
    patchLead(lead, { notes: [...lead.notes, { at: now, text }] }, 'Note added')
    setNoteText('')
    toast('Note added.')
  }

  function handleDelete(lead: Lead) {
    // Every child table declares `on delete cascade`, so this one click also
    // destroys the deal, the appointments, the chat history and the review
    // request. The old confirm said only "this cannot be undone", which gave no
    // hint that a booked job or a customer conversation was about to go with it.
    const attached = [
      opportunities.filter((o) => o.leadId === lead.id).length && 'its pipeline deal',
      appointments.filter((a) => a.leadId === lead.id).length && 'its appointments',
      conversations.filter((c) => c.leadId === lead.id).length && 'its chat history',
      reviews.filter((r) => r.leadId === lead.id).length && 'its review request',
    ].filter(Boolean) as string[]

    const warning = attached.length
      ? `Delete "${lead.name}"?\n\nThis also permanently deletes ${attached.join(', ')}.\n\nThis cannot be undone, and it applies to every staff member.`
      : `Delete "${lead.name}"?\n\nThis cannot be undone, and it applies to every staff member.`

    if (!window.confirm(warning)) return
    db.remove('leads', lead.id)
    setSelectedId(null)
    toast(attached.length ? `Lead deleted, along with ${attached.join(', ')}.` : 'Lead deleted.', 'info')
  }

  function openLead(id: string) {
    setNoteText('')
    setSelectedId(id)
  }

  return (
    <>
      <PageHeader
        title="Leads"
        description="Every inquiry from the website, phone, chat assistant, and referrals — saved to the shared database and visible to all staff in real time."
        actions={
          <Button variant="secondary" size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="size-4" aria-hidden="true" />
            Add lead
          </Button>
        }
      />

      {/* Filters — hidden while the collection is empty, since there is nothing to filter */}
      {leads.length > 0 && (
        <Card className="mb-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Input
                label="Search"
                type="search"
                placeholder="Name, phone, email, or service…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select
              label="Source"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as 'all' | LeadSource)}
              options={[{ value: 'all', label: 'All sources' }, ...ALL_SOURCES.map((s) => ({ value: s, label: SOURCE_LABELS[s] }))]}
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Filter by status">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              aria-pressed={statusFilter === 'all'}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === 'all' ? 'bg-brand-600 text-white shadow-sm' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              All ({leads.length})
            </button>
            {ALL_STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                aria-pressed={statusFilter === s}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  statusFilter === s ? 'bg-brand-600 text-white shadow-sm' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {STATUS_LABELS[s]} ({statusCounts.get(s) ?? 0})
              </button>
            ))}
          </div>
        </Card>
      )}

      {leads.length > 0 && (
        <p className="mb-3 text-xs font-semibold text-slate-400">
          Showing {filtered.length} of {leads.length} lead{leads.length === 1 ? '' : 's'}
        </p>
      )}

      {leads.length === 0 ? (
        <>
          <EmptyState
            title="No leads yet"
            hint="Leads land here on their own the moment someone reaches out — the quote form on the public site, the Comfort Assistant chat widget (bottom-right of any public page), or a missed call. You can also enter one by hand."
          />
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Button variant="secondary" size="sm" onClick={() => setAddOpen(true)}>
              <Plus className="size-4" aria-hidden="true" />
              Add lead
            </Button>
            <Link to="/contact-us" className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 transition-colors hover:text-brand-800">
              Submit the quote form
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </>
      ) : filtered.length === 0 ? (
        <EmptyState title="No leads match these filters" hint="Try clearing the search or choosing a different status." />
      ) : (
        <Table head={['Name', 'Service', 'Phone', 'Status', 'Source', 'Created', 'Assigned']}>
          {filtered.map((lead) => (
            <tr key={lead.id} onClick={() => openLead(lead.id)} className="cursor-pointer transition-colors hover:bg-brand-50/40">
              <td className="px-4 py-3">
                <button type="button" onClick={() => openLead(lead.id)} className="flex items-center gap-2 text-left font-semibold text-brand-900 hover:underline">
                  {lead.name}
                  <DemoBadge show={lead.demo} />
                </button>
              </td>
              <td className="px-4 py-3 text-slate-600">{lead.service}</td>
              <td className="px-4 py-3 whitespace-nowrap text-slate-600">{lead.phone}</td>
              <td className="px-4 py-3">
                <LeadStatusBadge status={lead.status} />
              </td>
              <td className="px-4 py-3 text-slate-600">{SOURCE_LABELS[lead.source]}</td>
              <td className="px-4 py-3 whitespace-nowrap text-slate-500">{fmtDate(lead.createdAt)}</td>
              <td className="px-4 py-3 text-slate-600">{lead.assignedTo ?? <span className="text-slate-400">—</span>}</td>
            </tr>
          ))}
        </Table>
      )}

      {/* Add lead modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add lead">
        <form className="space-y-4" onSubmit={handleAddLead}>
          <Input label="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Phone" type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <Select
            label="Service"
            required
            placeholder="Select a service…"
            options={SERVICE_OPTIONS}
            value={form.service}
            onChange={(e) => setForm({ ...form, service: e.target.value })}
          />
          <Textarea
            label="Description"
            placeholder="What does the customer need?"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="ghost" size="sm" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary" size="sm">
              Save lead
            </Button>
          </div>
        </form>
      </Modal>

      {/* Lead detail drawer */}
      <Modal open={Boolean(selected)} onClose={() => setSelectedId(null)} title="Lead details" placement="right">
        {selected && (
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-xl font-extrabold text-brand-950">{selected.name}</h3>
                <DemoBadge show={selected.demo} />
              </div>
              <p className="mt-0.5 text-sm font-semibold text-slate-500">{selected.service}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="size-3.5 text-slate-400" aria-hidden="true" />
                  {selected.phone || '—'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="size-3.5 text-slate-400" aria-hidden="true" />
                  {selected.email || '—'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-3.5 text-slate-400" aria-hidden="true" />
                  Created {fmtDate(selected.createdAt)}
                </span>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl bg-slate-50 p-4 text-sm">
              <div>
                <dt className="text-xs font-bold tracking-wide text-slate-400 uppercase">Source</dt>
                <dd className="mt-0.5 text-slate-700">{SOURCE_LABELS[selected.source]}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold tracking-wide text-slate-400 uppercase">Property</dt>
                <dd className="mt-0.5 text-slate-700 capitalize">{selected.propertyType ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold tracking-wide text-slate-400 uppercase">Preferred time</dt>
                <dd className="mt-0.5 text-slate-700">{selected.preferredTime || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold tracking-wide text-slate-400 uppercase">Last updated</dt>
                <dd className="mt-0.5 text-slate-700">{timeAgo(selected.updatedAt)}</dd>
              </div>
              {selected.description && (
                <div className="col-span-2">
                  <dt className="text-xs font-bold tracking-wide text-slate-400 uppercase">Description</dt>
                  <dd className="mt-0.5 leading-relaxed text-slate-700">{selected.description}</dd>
                </div>
              )}
            </dl>

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Status"
                value={selected.status}
                onChange={(e) => handleStatusChange(selected, e.target.value as LeadStatus)}
                options={ALL_STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] }))}
              />
              <Select
                label="Assigned to"
                value={selected.assignedTo ?? 'Unassigned'}
                onChange={(e) => handleAssignChange(selected, e.target.value)}
                options={TEAM}
              />
            </div>

            <div>
              <p className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                <Tag className="size-3.5 text-slate-400" aria-hidden="true" />
                Tags
              </p>
              {selected.tags.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {selected.tags.map((t) => (
                    <Badge key={t} tone="sky">
                      {t}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">No tags.</p>
              )}
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-slate-700">Notes</p>
              {selected.notes.length > 0 ? (
                <ul className="space-y-2">
                  {[...selected.notes]
                    .sort((a, b) => b.at.localeCompare(a.at))
                    .map((n) => (
                      <li key={n.at + n.text} className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700">
                        {n.text}
                        <span className="mt-1 block text-xs text-slate-400">{fmtDateTime(n.at)}</span>
                      </li>
                    ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-400">No notes yet.</p>
              )}
              <div className="mt-3 space-y-2">
                <Textarea
                  label="Add a note"
                  rows={2}
                  placeholder="Internal note about this lead…"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                />
                <Button variant="outline" size="sm" onClick={() => handleAddNote(selected)} disabled={!noteText.trim()}>
                  Add note
                </Button>
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-slate-700">Activity</p>
              {selected.activity.length > 0 ? (
                <ol className="space-y-2.5 border-l-2 border-slate-100 pl-4">
                  {[...selected.activity]
                    .sort((a, b) => b.at.localeCompare(a.at))
                    .map((a) => (
                      <li key={a.at + a.text} className="text-xs text-slate-600">
                        <span className="font-medium">{a.text}</span>
                        <span className="ml-2 text-slate-400">
                          {fmtDateTime(a.at)} · {timeAgo(a.at)}
                        </span>
                      </li>
                    ))}
                </ol>
              ) : (
                <p className="text-xs text-slate-400">No activity recorded.</p>
              )}
            </div>

            <div className="border-t border-slate-100 pt-4">
              <Button variant="ghost" size="sm" onClick={() => handleDelete(selected)} className="text-flame-600 hover:bg-flame-50">
                <Trash2 className="size-4" aria-hidden="true" />
                Delete lead
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
