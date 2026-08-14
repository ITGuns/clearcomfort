import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { BellRing, CheckCircle2, CircleDashed, ExternalLink, Facebook, MailOpen, Plus, Send, Star } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Lead, ReviewRequest, ReviewStatus } from '@/lib/types'
import { db, newId, useCollection, useConfig } from '@/lib/store/db'
import { BUSINESS } from '@/lib/constants'
import { Card, DemoBadge, EmptyState, KpiCard, PageHeader, ReviewStatusBadge, Table } from '../components'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'

/*
 * Nothing sends review requests — no SMS or email provider exists, and there is
 * no Settings control to connect one. These records track who you have ASKED,
 * so the wording says exactly that rather than implying a message went out.
 */
const ASK_NOTE = 'Marked as asked. Send them the link yourself — nothing goes out automatically.'

const KPIS: { status: ReviewStatus; label: string; icon: LucideIcon; tone: 'brand' | 'flame' | 'sky' | 'green' }[] = [
  { status: 'not_requested', label: 'Not requested', icon: CircleDashed, tone: 'brand' },
  { status: 'sent', label: 'Sent', icon: Send, tone: 'sky' },
  { status: 'opened', label: 'Opened', icon: MailOpen, tone: 'brand' },
  { status: 'completed', label: 'Completed', icon: CheckCircle2, tone: 'green' },
  { status: 'reminder_needed', label: 'Reminder needed', icon: BellRing, tone: 'flame' },
]

function fmtDate(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function PlatformLabel({ platform }: { platform: ReviewRequest['platform'] }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
      {platform === 'google' ? (
        <Star className="size-3.5 text-amber-500" aria-hidden="true" />
      ) : (
        <Facebook className="size-3.5 text-sky-600" aria-hidden="true" />
      )}
      {platform === 'google' ? 'Google' : 'Facebook'}
    </span>
  )
}

export default function ReviewsAdmin() {
  const toast = useToast()
  const reviews = useCollection<ReviewRequest>('reviews')
  const leads = useCollection<Lead>('leads')

  const savedUrl = useConfig('googleReviewUrl', BUSINESS.googleReviewUrl)
  const [urlDraft, setUrlDraft] = useState<string>(() => db.getConfig('googleReviewUrl', BUSINESS.googleReviewUrl))

  const [modalOpen, setModalOpen] = useState(false)
  const [modalLeadId, setModalLeadId] = useState('')
  const [modalPlatform, setModalPlatform] = useState<'google' | 'facebook'>('google')

  const counts = KPIS.map((k) => reviews.filter((r) => r.status === k.status).length)
  const completedCount = reviews.filter((r) => r.status === 'completed').length

  const eligibleLeads = leads.filter((l) => l.status === 'completed' || l.status === 'won')
  const noEligibleLeads = eligibleLeads.length === 0
  const noReviews = reviews.length === 0

  /** Records that you asked this customer. Keeps the original date on a re-ask. */
  const markAsked = (r: ReviewRequest) => {
    db.upsert<ReviewRequest>('reviews', { ...r, status: 'sent', sentAt: r.sentAt ?? new Date().toISOString() })
    toast(ASK_NOTE, 'info')
  }

  /**
   * A nudge for someone who already opened the request. This used to call the
   * same function as the first ask, which rewound their status from Opened back
   * to Sent, moved the KPIs, and overwrote the original date — losing the record
   * of when you first asked.
   */
  const markReminded = (r: ReviewRequest) => {
    db.upsert<ReviewRequest>('reviews', { ...r, status: 'reminder_needed' })
    toast(`Noted as needing a nudge — send ${r.customerName} the link again yourself.`, 'info')
  }

  const markCompleted = (r: ReviewRequest) => {
    db.upsert<ReviewRequest>('reviews', { ...r, status: 'completed', completedAt: new Date().toISOString() })
    toast(`${r.customerName} marked as review completed.`)
  }

  const saveUrl = () => {
    db.setConfig('googleReviewUrl', urlDraft.trim())
    toast('Review destination link saved.')
  }

  const openModal = () => {
    setModalLeadId('')
    setModalPlatform('google')
    setModalOpen(true)
  }

  const createRequest = (e: FormEvent) => {
    e.preventDefault()
    const lead = leads.find((l) => l.id === modalLeadId)
    if (!lead) return
    db.upsert<ReviewRequest>('reviews', {
      id: newId('rev'),
      leadId: lead.id,
      customerName: lead.name,
      platform: modalPlatform,
      status: 'sent',
      sentAt: new Date().toISOString(),
      completedAt: null,
    })
    setModalOpen(false)
    toast(ASK_NOTE, 'info')
  }

  return (
    <>
      <PageHeader
        title="Reviews"
        description="Track which customers you have asked for a review after a completed job. Saved to the shared database — but nothing is sent for you, so send the link yourself."
        actions={
          // Disabled buttons swallow hover, so the tooltip lives on the wrapper.
          <span title={noEligibleLeads ? 'No completed or won leads yet — a job has to be finished before its customer can be asked for a review.' : undefined}>
            <Button
              variant="secondary"
              size="sm"
              disabled={noEligibleLeads}
              aria-label={noEligibleLeads ? 'Request review — unavailable until a lead reaches completed or won status' : undefined}
              onClick={openModal}
            >
              <Plus className="size-4" aria-hidden="true" />
              Request review
            </Button>
          </span>
        }
      />

      {/* KPI row — five zeros say nothing, so it waits until something is tracked. */}
      {!noReviews && (
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
          {KPIS.map((k, i) => (
            <KpiCard
              key={k.status}
              label={k.label}
              value={counts[i]}
              icon={k.icon}
              tone={k.tone}
              hint={
                k.status === 'completed'
                  ? `${Math.round((completedCount / reviews.length) * 100)}% of tracked requests`
                  : undefined
              }
            />
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Request table */}
        <div className="min-w-0 lg:col-span-2">
          {noReviews ? (
            /* Nothing tracked yet: explain the prerequisite instead of pointing at a CTA that cannot fire. */
            <div className="space-y-4">
              <EmptyState
                title="No review requests yet"
                hint={
                  noEligibleLeads
                    ? 'A review request is attached to a finished job, and no lead has reached completed or won status yet. Move a lead to completed or won on the Leads page — or set its status to “Review requested” there and the tracker record is created for you.'
                    : 'Use “Request review” above to queue one for a completed or won lead — or set that lead’s status to “Review requested” on the Leads page and the tracker record is created for you.'
                }
              />
              <p className="text-center text-xs text-slate-500">
                <Link to="/admin/leads" className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800">
                  Go to Leads
                </Link>{' '}
                {noEligibleLeads ? 'to move a job to completed or won.' : 'to see who just finished a job.'}
              </p>
            </div>
          ) : (
            <>
              <h2 className="mb-3 font-display text-sm font-bold tracking-wide text-slate-500 uppercase">
                Review requests ({reviews.length})
              </h2>
              <Table head={['Customer', 'Platform', 'Status', 'Sent', 'Completed', 'Actions']}>
                {reviews.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-2 font-semibold text-brand-950">
                        {r.customerName}
                        <DemoBadge show={r.demo} />
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <PlatformLabel platform={r.platform} />
                    </td>
                    <td className="px-4 py-3">
                      <ReviewStatusBadge status={r.status} />
                    </td>
                    <td className="px-4 py-3 text-slate-500">{fmtDate(r.sentAt)}</td>
                    <td className="px-4 py-3 text-slate-500">{fmtDate(r.completedAt)}</td>
                    <td className="px-4 py-3">
                      {r.status === 'not_requested' && (
                        <Button size="sm" variant="outline" onClick={() => markAsked(r)}>
                          <Send className="size-3.5" aria-hidden="true" />
                          Mark as asked
                        </Button>
                      )}
                      {(r.status === 'sent' || r.status === 'opened' || r.status === 'reminder_needed') && (
                        <span className="flex flex-wrap items-center gap-2">
                          {/* Was "Send reminder" wired to the same call as the first
                              ask, which rewound an Opened request to Sent and
                              overwrote the date it was first asked. */}
                          <Button size="sm" variant="outline" onClick={() => markReminded(r)}>
                            <BellRing className="size-3.5" aria-hidden="true" />
                            Needs a nudge
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => markCompleted(r)}>
                            <CheckCircle2 className="size-3.5" aria-hidden="true" />
                            Mark completed
                          </Button>
                        </span>
                      )}
                      {r.status === 'completed' && <span className="text-slate-400">—</span>}
                    </td>
                  </tr>
                ))}
              </Table>
            </>
          )}
        </div>

        {/* Review destination */}
        <div className="min-w-0">
          <h2 className="mb-3 font-display text-sm font-bold tracking-wide text-slate-500 uppercase">Destination</h2>
          <Card>
            <h3 className="font-display text-base font-bold text-brand-950">Review destination</h3>
            <p className="mt-1 text-sm text-slate-500">
              Review requests link customers to this exact URL. Update it here if the Google listing link changes.
            </p>
            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault()
                saveUrl()
              }}
            >
              <Input
                label="Google review link"
                type="url"
                required
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                hint="Used by the review-request template as {review_link}."
              />
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" variant="secondary" size="sm" disabled={urlDraft.trim() === savedUrl}>
                  Save link
                </Button>
                <a
                  href={savedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800 hover:underline"
                >
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                  Open saved link
                </a>
              </div>
            </form>
          </Card>
        </div>
      </div>

      {/* Request review modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Request a review" placement="center">
        <form className="space-y-4" onSubmit={createRequest}>
          {/* Belt and braces: the trigger is disabled at zero, but the list can empty while this is open. */}
          {noEligibleLeads && (
            <p className="rounded-xl bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600">
              No lead has reached completed or won status yet, so there is nobody to ask.{' '}
              <Link to="/admin/leads" className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800">
                Go to Leads
              </Link>{' '}
              and move a finished job to completed or won first.
            </p>
          )}
          <Select
            label="Customer"
            required
            placeholder={noEligibleLeads ? 'No completed or won leads yet' : 'Select a completed or won lead…'}
            options={eligibleLeads.map((l) => ({ value: l.id, label: `${l.name} — ${l.service}` }))}
            value={modalLeadId}
            onChange={(e) => setModalLeadId(e.target.value)}
            hint="Only leads marked completed or won are listed."
          />
          <Select
            label="Platform"
            required
            options={[
              { value: 'google', label: 'Google' },
              { value: 'facebook', label: 'Facebook' },
            ]}
            value={modalPlatform}
            onChange={(e) => setModalPlatform(e.target.value as 'google' | 'facebook')}
          />
          <p className="rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
            Nothing is sent for you — copy the review link and send it yourself. This only records that you asked, for
            actually reach customers.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary" size="sm" disabled={noEligibleLeads}>
              <Send className="size-4" aria-hidden="true" />
              Queue request
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
