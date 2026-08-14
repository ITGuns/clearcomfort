import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, ArrowRight, CheckCircle2, FileText, Info, MessagesSquare, Phone, Trash2, UserPlus } from 'lucide-react'
import { PageHeader, Card, KpiCard, EmptyState, Table, BarChart, LineChart } from '../components'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { getEvents, clearEvents } from '@/lib/analytics'
import type { AnalyticsEvent } from '@/lib/types'

/* ---------- helpers ---------- */

function prettify(name: string): string {
  const s = name.replace(/_/g, ' ')
  return s.charAt(0).toUpperCase() + s.slice(1)
}

function timeAgo(iso: string): string {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000))
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

/**
 * Subscribe to the first-party tracker — same-window updates via
 * `cc:analytics`, other-tab updates via the browser's `storage` event.
 */
function useAnalyticsEvents(): AnalyticsEvent[] {
  const [events, setEvents] = useState<AnalyticsEvent[]>(() => getEvents())
  useEffect(() => {
    const refresh = () => setEvents(getEvents())
    window.addEventListener('cc:analytics', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('cc:analytics', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])
  return events
}

/* ---------- funnel bars (simple divs, brand colors) ---------- */

function FunnelBar({ label, count, widthPct, color }: { label: string; count: number; widthPct: number; color: string }) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-600">{label}</span>
        <span className="font-bold text-brand-950">{count}</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.max(0, Math.min(100, widthPct))}%` }} aria-hidden="true" />
      </div>
    </div>
  )
}

function Funnel({
  title,
  fromLabel,
  fromCount,
  toLabel,
  toCount,
  hint,
}: {
  title: string
  fromLabel: string
  fromCount: number
  toLabel: string
  toCount: number
  hint: string
}) {
  /* A rate needs a non-zero denominator, AND a denominator that actually bounds
     the numerator. Both failures print a lie: no "from" events would show a
     false 0%, and more "to" than "from" would show something like 300% next to
     bars the renderer clamps to equal width. Report "—" instead. */
  const pct = fromCount > 0 && toCount <= fromCount ? Math.round((toCount / fromCount) * 100) : null
  const noData = fromCount === 0 && toCount === 0
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold tracking-wide text-slate-400 uppercase">{title}</p>
        <p
          className={`text-xs font-bold ${pct === null ? 'text-slate-400' : 'text-brand-950'}`}
          title={pct === null ? `No "${fromLabel}" events recorded — the conversion rate is unknown.` : undefined}
        >
          {pct === null ? '—' : `${pct}%`}
        </p>
      </div>
      {noData ? (
        <p className="mt-2 text-xs leading-relaxed text-slate-500">{hint}</p>
      ) : (
        <div className="mt-2.5 space-y-2.5">
          <FunnelBar label={fromLabel} count={fromCount} widthPct={fromCount > 0 ? 100 : 0} color="bg-brand-600" />
          {/* pct === null here means the step ran without a recorded start — show it at full width, not zero. */}
          <FunnelBar label={toLabel} count={toCount} widthPct={pct ?? 100} color="bg-sky-500" />
        </div>
      )}
    </div>
  )
}

/* ---------- page ---------- */

export default function Analytics() {
  const events = useAnalyticsEvents()
  const toast = useToast()

  const nameCounts = useMemo(() => {
    const map = new Map<string, number>()
    for (const e of events) map.set(e.name, (map.get(e.name) ?? 0) + 1)
    return map
  }, [events])

  const { labels, dayCounts } = useMemo(() => {
    const byDay = new Map<string, number>()
    for (const e of events) {
      const key = new Date(e.at).toDateString()
      byDay.set(key, (byDay.get(key) ?? 0) + 1)
    }
    const labels: string[] = []
    const dayCounts: number[] = []
    for (let i = 13; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      labels.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))
      dayCounts.push(byDay.get(d.toDateString()) ?? 0)
    }
    return { labels, dayCounts }
  }, [events])

  const topEvents = useMemo(
    () =>
      [...nameCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([name, value]) => ({ label: prettify(name), value })),
    [nameCounts],
  )

  const phonePlacements = useMemo(() => {
    const map = new Map<string, number>()
    for (const e of events) {
      if (e.name !== 'phone_click') continue
      const where = e.meta?.where ?? 'unknown'
      map.set(where, (map.get(where) ?? 0) + 1)
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1])
  }, [events])

  const total = events.length
  const phoneClicks = nameCounts.get('phone_click') ?? 0
  const formsStarted = nameCounts.get('form_started') ?? 0
  const formsCompleted = nameCounts.get('form_completed') ?? 0
  /* Starts can legitimately trail completions — events were cleared mid-funnel, or a completion
     was recorded by a build that counted starts differently. Either way the ratio is not a real
     rate, so say so rather than printing an impossible one. */
  const formCompletion =
    formsStarted > 0 && formsCompleted <= formsStarted ? Math.round((formsCompleted / formsStarted) * 100) : null
  const formCompletionHint =
    formCompletion !== null
      ? `${formCompletion}% completion`
      : formsCompleted > 0
        ? 'Completion rate unavailable — more completions than starts recorded'
        : undefined
  const chatOpens = nameCounts.get('chat_opened') ?? 0
  const chatLeads = nameCounts.get('chat_lead_created') ?? 0
  const leadsCreated = nameCounts.get('lead_created') ?? 0
  const funnelsEmpty = formsStarted === 0 && formsCompleted === 0 && chatOpens === 0 && chatLeads === 0
  const lastEvent = events.length > 0 ? events[events.length - 1] : null

  function handleClear() {
    if (!window.confirm('Clear all analytics events recorded in this browser? This cannot be undone.')) return
    clearEvents()
    toast('Local analytics events cleared.', 'info')
  }

  return (
    <>
      <PageHeader
        title="Analytics"
        description="Real interactions recorded by the first-party tracker on this device — nothing here is simulated."
        actions={
          total > 0 ? (
            <Button variant="outline" size="sm" onClick={handleClear}>
              <Trash2 className="size-4" aria-hidden="true" />
              Clear local events
            </Button>
          ) : undefined
        }
      />

      <div className="space-y-6">
        <Card className="flex items-start gap-3 border-brand-200 bg-brand-50/50">
          <Info className="mt-0.5 size-5 shrink-0 text-brand-600" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-slate-600">
            {/* Unlike leads and conversations, analytics events genuinely are
                per-browser — so this claim stays. What was untrue was pointing
                at a Settings control for GA4/Plausible that does not exist. */}
            <span className="font-bold text-brand-950">Events are recorded in this browser only</span> by a small
            first-party tracker, so these figures cover this device and are cleared with its storage. They are not
            site-wide totals, and no third-party analytics is connected.
          </p>
        </Card>

        {total === 0 ? (
          <>
            <EmptyState
              title="No events recorded yet"
              hint="Nothing has been tracked in this browser yet. Browse the public site to generate real events — click the phone number, start the quote form, or open the Comfort Assistant chat widget (bottom-right of any public page). Phone clicks, form steps, chat opens and new leads all appear here (updates from another tab arrive when that tab writes)."
            />
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              <Link to="/" className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 transition-colors hover:text-brand-800">
                Open the public site
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/contact-us"
                className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 transition-colors hover:text-brand-800"
              >
                Start the quote form
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
              <KpiCard label="Total events" value={total} hint={lastEvent ? `Last: ${timeAgo(lastEvent.at)}` : undefined} icon={Activity} tone="brand" />
              <KpiCard label="Phone clicks" value={phoneClicks} icon={Phone} tone="flame" />
              <KpiCard label="Forms started" value={formsStarted} icon={FileText} tone="sky" />
              <KpiCard label="Forms completed" value={formsCompleted} hint={formCompletionHint} icon={CheckCircle2} tone="green" />
              <KpiCard label="Chat opens" value={chatOpens} icon={MessagesSquare} tone="brand" />
              <KpiCard label="Leads created" value={leadsCreated} icon={UserPlus} tone="green" />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <h2 className="font-display text-sm font-bold text-brand-950">Events — last 14 days</h2>
                <p className="mt-0.5 text-xs text-slate-400">All tracked events, bucketed by day.</p>
                <div className="mt-4">
                  <LineChart series={[{ name: 'All events', values: dayCounts }]} labels={labels} ariaLabel="Tracked events per day over the last 14 days" />
                </div>
              </Card>

              <Card>
                <h2 className="font-display text-sm font-bold text-brand-950">Top events</h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  {topEvents.length === 1 ? 'The only event type recorded so far.' : `The ${topEvents.length} most frequent event types.`}
                </p>
                <div className="mt-4">
                  <BarChart data={topEvents} ariaLabel="Most frequent event types" />
                </div>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <h2 className="font-display text-sm font-bold text-brand-950">Conversion funnels</h2>
                <p className="mt-0.5 text-xs text-slate-400">Step-to-step conversion from recorded events.</p>
                {funnelsEmpty ? (
                  <div className="mt-4">
                    <EmptyState
                      title="No funnel events yet"
                      hint="Start the quote form on the public site, or open the Comfort Assistant chat widget (bottom-right of any public page), to record the first step."
                    />
                  </div>
                ) : (
                  <div className="mt-5 space-y-6">
                    <Funnel
                      title="Lead form"
                      fromLabel="Form started"
                      fromCount={formsStarted}
                      toLabel="Form completed"
                      toCount={formsCompleted}
                      hint="No quote-form events yet — start the form on the public site to record this funnel."
                    />
                    <Funnel
                      title="Chat assistant"
                      fromLabel="Chat opened"
                      fromCount={chatOpens}
                      toLabel="Chat lead created"
                      toCount={chatLeads}
                      hint="No chat events yet — open the Comfort Assistant (bottom-right of any public page) to record this funnel."
                    />
                  </div>
                )}
              </Card>

              <div>
                <h2 className="mb-3 font-display text-sm font-bold text-brand-950">Phone clicks by placement</h2>
                {phonePlacements.length === 0 ? (
                  <EmptyState
                    title="No phone clicks yet"
                    hint="Click the phone number in the header, hero or footer of the public site to record one."
                  />
                ) : (
                  <Table head={['Placement', 'Clicks', 'Share']}>
                    {phonePlacements.map(([where, count]) => (
                      <tr key={where} className="hover:bg-slate-50/60">
                        <td className="px-4 py-3 font-semibold text-slate-700">{prettify(where)}</td>
                        <td className="px-4 py-3 text-slate-600">{count}</td>
                        <td className="px-4 py-3 text-slate-500">{phoneClicks > 0 ? Math.round((count / phoneClicks) * 100) : 0}%</td>
                      </tr>
                    ))}
                  </Table>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  )
}
