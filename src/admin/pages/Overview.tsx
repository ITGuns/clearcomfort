import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck2,
  CalendarClock,
  Clock,
  FileWarning,
  Inbox,
  Percent,
  PhoneOutgoing,
  Star,
  Target,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { PageHeader, Card, KpiCard, EmptyState, DemoBadge, LineChart } from '../components'
import { useCollection } from '@/lib/store/db'
import { getEvents } from '@/lib/analytics'
import type { Appointment, AutomationRule, Lead, Opportunity, ReviewRequest } from '@/lib/types'

const HOUR = 3600 * 1000

function timeAgo(iso: string): string {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000))
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.round(hrs / 24)}d ago`
}

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`
}

interface Recommendation {
  key: string
  icon: LucideIcon
  claim: string
  detail: string
  to: string
  linkLabel: string
}

export default function Overview() {
  const leads = useCollection<Lead>('leads')
  const opportunities = useCollection<Opportunity>('opportunities')
  const appointments = useCollection<Appointment>('appointments')
  const reviews = useCollection<ReviewRequest>('reviews')
  const automations = useCollection<AutomationRule>('automations')

  /* ---------- KPIs (all derived from store data) ---------- */
  const byStatus = (s: Lead['status']) => leads.filter((l) => l.status === s).length
  const newCount = byStatus('new')
  const contacted = byStatus('contacted')
  const qualified = byStatus('qualified')
  const won = byStatus('won')
  const lost = byStatus('lost')
  const activeAppts = appointments.filter((a) => a.status === 'requested' || a.status === 'confirmed').length
  const openOpps = opportunities.filter((o) => o.stage !== 'won' && o.stage !== 'lost')
  const openValue = openOpps.reduce((sum, o) => sum + o.value, 0)
  const wonValue = opportunities.filter((o) => o.stage === 'won').reduce((sum, o) => sum + o.value, 0)
  const decided = won + lost
  const conversion = decided === 0 ? '—' : `${Math.round((won / decided) * 100)}%`

  /* ---------- Leads by day, last 14 days ---------- */
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - (13 - i))
    return d
  })
  const labels = days.map((d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }))
  const leadCounts = days.map((d, i) => {
    const start = d.getTime()
    const end = i < days.length - 1 ? days[i + 1].getTime() : start + 24 * HOUR
    return leads.filter((l) => {
      const t = new Date(l.createdAt).getTime()
      return t >= start && t < end
    }).length
  })

  /* ---------- Recommendations (heuristics over actual store + analytics data) ---------- */
  const recommendations: Recommendation[] = []

  const staleNew = leads.filter((l) => l.status === 'new' && Date.now() - new Date(l.createdAt).getTime() > 4 * HOUR)
  if (staleNew.length > 0) {
    recommendations.push({
      key: 'stale-leads',
      icon: Clock,
      claim: `${plural(staleNew.length, 'new lead')} haven't been contacted`,
      detail: 'Created more than 4 hours ago and still marked "new".',
      to: '/admin/leads',
      linkLabel: 'Go to leads',
    })
  }

  const requestedAppts = appointments.filter((a) => a.status === 'requested').length
  if (requestedAppts > 0) {
    recommendations.push({
      key: 'appt-requests',
      icon: CalendarCheck2,
      claim: `${plural(requestedAppts, 'appointment request')} await confirmation`,
      detail: 'Customers are waiting on a confirmed time window.',
      to: '/admin/appointments',
      linkLabel: 'Review appointments',
    })
  }

  const reviewable = reviews.filter((r) => r.status === 'reminder_needed' || r.status === 'not_requested').length
  if (reviewable > 0) {
    recommendations.push({
      key: 'reviews-due',
      icon: Star,
      claim: `${plural(reviewable, 'completed job')} could use a review request`,
      detail: 'Marked "not requested" or "reminder needed" in the review tracker.',
      to: '/admin/reviews',
      linkLabel: 'Open review tracker',
    })
  }

  const disabled = automations.filter((a) => !a.enabled)
  if (disabled.length > 0) {
    const reviewAutoOff = disabled.some((a) => a.name.toLowerCase().includes('review'))
    recommendations.push({
      key: 'automations-off',
      icon: Zap,
      claim: reviewAutoOff
        ? `Review-request automation is off${disabled.length > 1 ? ` (+${disabled.length - 1} more disabled)` : ''}`
        : `${plural(disabled.length, 'automation')} turned off`,
      detail: 'Disabled rules never fire, even once an SMS/email provider is connected.',
      to: '/admin/automations',
      linkLabel: 'Manage automations',
    })
  }

  const events = getEvents()
  const formStarted = events.filter((e) => e.name === 'form_started').length
  const formCompleted = events.filter((e) => e.name === 'form_completed').length
  // Needs a real sample — one abandoned form on a fresh device is not a trend.
  const MIN_FORM_SAMPLE = 5
  if (formStarted >= MIN_FORM_SAMPLE && formStarted > formCompleted * 1.5) {
    recommendations.push({
      key: 'form-abandonment',
      icon: FileWarning,
      claim: 'Forms are being abandoned',
      detail: `Only ${Math.round((formCompleted / formStarted) * 100)}% of started forms were completed on this device (${formCompleted} of ${formStarted}) — consider shortening the form.`,
      to: '/admin/analytics',
      linkLabel: 'See analytics',
    })
  }

  /* ---------- Recent activity (flattened from lead activity logs) ---------- */
  const activity = leads
    .flatMap((l) => l.activity.map((a) => ({ at: a.at, text: a.text, name: l.name, leadId: l.id, demo: l.demo })))
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 8)

  return (
    <>
      <PageHeader
        title="Overview"
        description="A live snapshot of leads, appointments, and open work — every number below is derived from the data currently stored in this dashboard."
      />

      {/* KPI grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="New leads" value={newCount} hint="Awaiting first contact" icon={Inbox} tone="flame" />
        <KpiCard label="Contacted" value={contacted} hint="Conversation started" icon={PhoneOutgoing} tone="sky" />
        <KpiCard label="Qualified" value={qualified} hint="Ready for estimate" icon={BadgeCheck} tone="brand" />
        <KpiCard label="Appointments" value={activeAppts} hint="Requested + confirmed" icon={CalendarClock} tone="sky" />
        <KpiCard
          label="Open opportunities"
          value={openOpps.length}
          hint={`$${openValue.toLocaleString('en-US')} open value`}
          icon={Target}
          tone="brand"
        />
        <KpiCard label="Won" value={won} hint={`$${wonValue.toLocaleString('en-US')} in won work`} icon={Trophy} tone="green" />
        <KpiCard label="Lost" value={lost} hint="Keep for re-engagement" icon={XCircle} tone="flame" />
        <KpiCard label="Conversion rate" value={conversion} hint={decided === 0 ? 'No decided leads yet' : `${won} won / ${lost} lost`} icon={Percent} tone="green" />
      </div>

      {/* Chart + recommendations */}
      <div className="mt-6 grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <h2 className="font-display text-sm font-extrabold text-brand-950">Leads — last 14 days</h2>
          <p className="mt-0.5 text-xs text-slate-400">New leads by the day they were created.</p>
          <div className="mt-4">
            <LineChart series={[{ name: 'Leads', values: leadCounts }]} labels={labels} ariaLabel="New leads per day over the last 14 days" />
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="font-display text-sm font-extrabold text-brand-950">Recommendations</h2>
          <p className="mt-0.5 text-xs text-slate-400">Based on the data currently in this dashboard.</p>
          {recommendations.length === 0 ? (
            <div className="mt-4">
              <EmptyState title="Nothing needs attention" hint="No follow-ups, confirmations, or review requests are overdue right now." />
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {recommendations.map((r) => (
                <li key={r.key} className="flex items-start gap-3 py-3 first:pt-1 last:pb-0">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <r.icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-brand-950">{r.claim}</p>
                    <p className="mt-0.5 text-xs text-slate-400">{r.detail}</p>
                    <Link
                      to={r.to}
                      className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-brand-600 transition-colors hover:text-brand-800"
                    >
                      {r.linkLabel}
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Recent activity */}
      <Card className="mt-6">
        <h2 className="font-display text-sm font-extrabold text-brand-950">Recent activity</h2>
        <p className="mt-0.5 text-xs text-slate-400">Latest entries from lead activity logs.</p>
        {activity.length === 0 ? (
          <div className="mt-4">
            <EmptyState title="No activity yet" hint="Activity appears here as leads are created and worked." />
          </div>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {activity.map((a, i) => (
              <li key={`${a.leadId}-${a.at}-${i}`} className="flex items-start gap-3 py-3 first:pt-1 last:pb-0">
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-300" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to="/admin/leads" className="text-sm font-bold text-brand-950 hover:text-brand-700">
                      {a.name}
                    </Link>
                    <DemoBadge show={a.demo} />
                    <span className="ml-auto text-xs text-slate-400">{timeAgo(a.at)}</span>
                  </div>
                  <p className="mt-0.5 text-sm text-slate-600">{a.text}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  )
}
