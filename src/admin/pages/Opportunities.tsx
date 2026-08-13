import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Percent, Plus, TrendingUp, Trophy, Wallet } from 'lucide-react'
import type { Lead, Opportunity, OpportunityStage } from '@/lib/types'
import { db, newId, useCollection } from '@/lib/store/db'
import { track } from '@/lib/analytics'
import { SERVICE_OPTIONS } from '@/lib/constants'
import { DemoBadge, EmptyState, KpiCard, PageHeader, StageBadge } from '../components'
import { Button } from '@/components/ui/Button'
import { Input, Select, Textarea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'

const STAGES: { id: OpportunityStage; label: string }[] = [
  { id: 'new', label: 'New' },
  { id: 'estimate_sent', label: 'Estimate sent' },
  { id: 'negotiating', label: 'Negotiating' },
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'won', label: 'Won' },
  { id: 'lost', label: 'Lost' },
]

const STAGE_OPTIONS = STAGES.map((s) => ({ value: s.id, label: s.label }))

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

function clampProbability(raw: string): number {
  return Math.min(100, Math.max(0, Math.round(Number(raw) || 0)))
}

interface EditDraft {
  stage: OpportunityStage
  value: string
  probability: string
  notes: string
  nextAction: string
}

interface AddDraft {
  leadId: string
  service: string
  value: string
  stage: OpportunityStage
}

const EMPTY_ADD: AddDraft = { leadId: '', service: SERVICE_OPTIONS[0], value: '', stage: 'new' }

export default function Opportunities() {
  const opportunities = useCollection<Opportunity>('opportunities')
  const leads = useCollection<Lead>('leads')
  const toast = useToast()

  const [editing, setEditing] = useState<Opportunity | null>(null)
  const [draft, setDraft] = useState<EditDraft>({ stage: 'new', value: '', probability: '', notes: '', nextAction: '' })
  const [adding, setAdding] = useState(false)
  const [addDraft, setAddDraft] = useState<AddDraft>(EMPTY_ADD)

  const leadName = useMemo(() => {
    const map = new Map<string, string>()
    leads.forEach((l) => map.set(l.id, l.name))
    return (id: string) => map.get(id) ?? 'Unknown'
  }, [leads])

  const open = opportunities.filter((o) => o.stage !== 'won' && o.stage !== 'lost')
  const openValue = open.reduce((sum, o) => sum + o.value, 0)
  const weightedValue = Math.round(open.reduce((sum, o) => sum + (o.value * o.probability) / 100, 0))
  const wonOpps = opportunities.filter((o) => o.stage === 'won')
  const lostCount = opportunities.filter((o) => o.stage === 'lost').length
  const wonValue = wonOpps.reduce((sum, o) => sum + o.value, 0)
  const decided = wonOpps.length + lostCount
  const winRate = decided === 0 ? '—' : `${Math.round((wonOpps.length / decided) * 100)}%`

  /** Every opportunity hangs off a lead, so both collections drive the zero-data path. */
  const noOpportunities = opportunities.length === 0
  const noLeads = leads.length === 0

  function openEdit(opp: Opportunity) {
    setEditing(opp)
    setDraft({
      stage: opp.stage,
      value: String(opp.value),
      probability: String(opp.probability),
      notes: opp.notes,
      nextAction: opp.nextAction,
    })
  }

  function saveEdit(e: FormEvent) {
    e.preventDefault()
    if (!editing) return
    db.upsert<Opportunity>('opportunities', {
      ...editing,
      stage: draft.stage,
      value: Math.max(0, Number(draft.value) || 0),
      probability: clampProbability(draft.probability),
      notes: draft.notes,
      nextAction: draft.nextAction,
    })
    track('opportunity_updated', { stage: draft.stage })
    toast('Opportunity updated.')
    setEditing(null)
  }

  function createOpportunity(e: FormEvent) {
    e.preventDefault()
    if (!addDraft.leadId) return
    db.upsert<Opportunity>('opportunities', {
      id: newId('opp'),
      leadId: addDraft.leadId,
      service: addDraft.service,
      stage: addDraft.stage,
      value: Math.max(0, Number(addDraft.value) || 0),
      probability: addDraft.stage === 'won' ? 100 : addDraft.stage === 'lost' ? 0 : 50,
      notes: '',
      nextAction: '',
    })
    track('opportunity_created', { stage: addDraft.stage })
    toast('Opportunity added to the pipeline.')
    setAdding(false)
  }

  return (
    <>
      <PageHeader
        title="Opportunities"
        description="Sales pipeline — track every estimate from first contact to won or lost."
        actions={
          // Disabled buttons swallow hover, so the tooltip lives on the wrapper.
          <span title={noLeads ? 'Add a lead first — every opportunity is attached to one.' : undefined}>
            <Button
              size="sm"
              disabled={noLeads}
              aria-label={noLeads ? 'Add opportunity — unavailable until there is a lead to attach it to' : undefined}
              onClick={() => {
                setAddDraft(EMPTY_ADD)
                setAdding(true)
              }}
            >
              <Plus className="size-4" aria-hidden="true" />
              Add opportunity
            </Button>
          </span>
        }
      />

      {noOpportunities ? (
        /* Nothing in the pipeline: one page-level explanation beats four $0 KPIs and six empty columns. */
        <div className="space-y-4">
          <EmptyState
            title="No opportunities yet"
            hint={
              noLeads
                ? 'An opportunity is an estimate attached to a lead, and there are no leads yet. Submit the quote form on the public site, or use “Add lead” on the Leads page — then come back and use “Add opportunity”.'
                : 'Opportunities track an estimate from first contact to won or lost. Use “Add opportunity” above to start one from a lead you already have.'
            }
          />
          <p className="text-center text-xs text-slate-500">
            <Link to="/admin/leads" className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800">
              Go to Leads
            </Link>{' '}
            {noLeads ? 'to capture the first one.' : 'to see who is ready for an estimate.'}
          </p>
        </div>
      ) : (
        <>
          {/* KPIs */}
          <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard label="Open pipeline" value={usd.format(openValue)} hint={`${open.length} open opportunit${open.length === 1 ? 'y' : 'ies'}`} icon={Wallet} tone="brand" />
            <KpiCard label="Weighted value" value={usd.format(weightedValue)} hint="Value × probability across open deals" icon={TrendingUp} tone="sky" />
            <KpiCard label="Won value" value={usd.format(wonValue)} hint={`${wonOpps.length} won`} icon={Trophy} tone="green" />
            <KpiCard label="Win rate" value={winRate} hint={decided === 0 ? 'No decided deals yet' : `${wonOpps.length} won · ${lostCount} lost`} icon={Percent} tone="flame" />
          </div>

          {/* Kanban board */}
          <div className="flex gap-4 overflow-x-auto pb-4" role="list" aria-label="Pipeline stages">
            {STAGES.map(({ id, label }) => {
              const items = opportunities.filter((o) => o.stage === id)
              const total = items.reduce((sum, o) => sum + o.value, 0)
              return (
                <section key={id} role="listitem" aria-label={`${label} stage`} className="w-72 shrink-0 rounded-2xl border border-slate-200/80 bg-slate-100/70 p-3">
                  <header className="flex items-center justify-between gap-2 px-1 pb-3">
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-sm font-bold text-brand-950">{label}</h2>
                      <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-slate-500 ring-1 ring-slate-200">{items.length}</span>
                    </div>
                    <span className="text-xs font-semibold text-slate-500">{usd.format(total)}</span>
                  </header>
                  <div className="space-y-2.5">
                    {items.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-slate-300 px-3 py-6 text-center text-xs text-slate-400">No opportunities</p>
                    ) : (
                      items.map((opp) => (
                        <button
                          key={opp.id}
                          type="button"
                          onClick={() => openEdit(opp)}
                          className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-card focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:outline-none"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-display text-sm font-bold text-brand-950">{leadName(opp.leadId)}</p>
                            <DemoBadge show={opp.demo} />
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500">{opp.service}</p>
                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <span className="font-display text-base font-extrabold text-brand-950">{usd.format(opp.value)}</span>
                            <span className="text-xs font-semibold text-slate-500">{opp.probability}% likely</span>
                          </div>
                          <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                            <StageBadge stage={opp.stage} />
                            {opp.nextAction && (
                              <span className="inline-flex min-w-0 items-center gap-1 text-xs text-slate-500">
                                <ArrowRight className="size-3 shrink-0" aria-hidden="true" />
                                <span className="truncate">{opp.nextAction}</span>
                              </span>
                            )}
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </section>
              )
            })}
          </div>
        </>
      )}

      {/* Edit drawer */}
      <Modal open={editing !== null} onClose={() => setEditing(null)} title="Edit opportunity" placement="right">
        {editing && (
          <form className="space-y-4" onSubmit={saveEdit}>
            <div className="flex items-center gap-2">
              <p className="font-display text-base font-bold text-brand-950">{leadName(editing.leadId)}</p>
              <DemoBadge show={editing.demo} />
            </div>
            <p className="-mt-3 text-sm text-slate-500">{editing.service}</p>
            <Select
              label="Stage"
              options={STAGE_OPTIONS}
              value={draft.stage}
              onChange={(e) => setDraft((d) => ({ ...d, stage: e.target.value as OpportunityStage }))}
            />
            <Input
              label="Value ($)"
              type="number"
              min={0}
              step={1}
              inputMode="numeric"
              value={draft.value}
              onChange={(e) => setDraft((d) => ({ ...d, value: e.target.value }))}
            />
            <Input
              label="Probability (%)"
              type="number"
              min={0}
              max={100}
              step={1}
              inputMode="numeric"
              hint="Likelihood of winning, 0–100"
              value={draft.probability}
              onChange={(e) => setDraft((d) => ({ ...d, probability: e.target.value }))}
            />
            <Textarea label="Notes" value={draft.notes} onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))} />
            <Input
              label="Next action"
              placeholder="e.g. Follow up on estimate"
              value={draft.nextAction}
              onChange={(e) => setDraft((d) => ({ ...d, nextAction: e.target.value }))}
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="secondary" size="sm">
                Save changes
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Add opportunity */}
      <Modal open={adding} onClose={() => setAdding(false)} title="Add opportunity">
        {noLeads ? (
          /* The lead picker would be empty — explain the prerequisite instead of a dead dropdown. */
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-slate-600">
              Every opportunity is attached to a lead, and there are no leads yet. A quote form submission on the public
              site creates one automatically, or add one by hand with “Add lead” on the{' '}
              <Link to="/admin/leads" className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800">
                Leads
              </Link>{' '}
              page.
            </p>
            <div className="flex justify-end pt-2">
              <Button variant="outline" size="sm" onClick={() => setAdding(false)}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <form className="space-y-4" onSubmit={createOpportunity}>
            <Select
              label="Lead"
              required
              placeholder="Select a lead…"
              options={leads.map((l) => ({ value: l.id, label: `${l.name} — ${l.service}` }))}
              value={addDraft.leadId}
              onChange={(e) => {
                const leadId = e.target.value
                const lead = leads.find((l) => l.id === leadId)
                setAddDraft((d) => ({ ...d, leadId, service: lead?.service ?? d.service }))
              }}
            />
            <Select
              label="Service"
              options={SERVICE_OPTIONS}
              value={addDraft.service}
              onChange={(e) => setAddDraft((d) => ({ ...d, service: e.target.value }))}
            />
            <Input
              label="Value ($)"
              type="number"
              min={0}
              step={1}
              inputMode="numeric"
              placeholder="0"
              value={addDraft.value}
              onChange={(e) => setAddDraft((d) => ({ ...d, value: e.target.value }))}
            />
            <Select
              label="Stage"
              options={STAGE_OPTIONS}
              value={addDraft.stage}
              onChange={(e) => setAddDraft((d) => ({ ...d, stage: e.target.value as OpportunityStage }))}
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setAdding(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="secondary" size="sm">
                Add opportunity
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  )
}
