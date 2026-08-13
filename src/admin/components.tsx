import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import type { AppointmentStatus, LeadStatus, OpportunityStage, ReviewStatus } from '@/lib/types'

/* ---------- Shared admin building blocks ---------- */

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 animate-fade-up">
      <div>
        <h1 className="font-display text-[1.65rem] leading-tight font-extrabold tracking-tight text-brand-950">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-white/70 bg-white/90 p-5 shadow-card backdrop-blur-sm ${className}`}>
      {children}
    </div>
  )
}

export function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'brand',
}: {
  label: string
  value: string | number
  hint?: string
  icon?: LucideIcon
  tone?: 'brand' | 'flame' | 'sky' | 'green'
}) {
  const tones = {
    brand: 'from-brand-50 to-brand-100/60 text-brand-600',
    flame: 'from-flame-50 to-flame-100/60 text-flame-600',
    sky: 'from-sky-50 to-sky-100/60 text-sky-600',
    green: 'from-emerald-50 to-emerald-100/60 text-emerald-600',
  }
  return (
    <Card className="group transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">{label}</p>
          <p className="mt-1.5 font-display text-[1.75rem] leading-none font-extrabold tracking-tight text-brand-950">
            {value}
          </p>
          {hint && <p className="mt-2 text-xs leading-relaxed text-slate-500">{hint}</p>}
        </div>
        {Icon && (
          <span
            className={`flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br transition-transform duration-300 group-hover:scale-110 ${tones[tone]}`}
          >
            <Icon className="size-5" aria-hidden="true" />
          </span>
        )}
      </div>
    </Card>
  )
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white/50 px-6 py-12 text-center">
      <p className="font-display text-sm font-bold text-slate-500">{title}</p>
      {hint && <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">{hint}</p>}
    </div>
  )
}

/** Small badge shown next to records that came from the demo seed. */
export function DemoBadge({ show }: { show?: boolean }) {
  if (!show) return null
  return (
    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-slate-500 uppercase" title="Seeded demo record">
      demo
    </span>
  )
}

/* ---------- Status badges (icon + label, never color alone) ---------- */

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  const map: Record<LeadStatus, { label: string; tone: 'brand' | 'sky' | 'flame' | 'green' | 'amber' | 'slate' }> = {
    new: { label: 'New', tone: 'flame' },
    contacted: { label: 'Contacted', tone: 'sky' },
    qualified: { label: 'Qualified', tone: 'brand' },
    appointment_requested: { label: 'Appt requested', tone: 'amber' },
    appointment_confirmed: { label: 'Appt confirmed', tone: 'sky' },
    in_progress: { label: 'In progress', tone: 'brand' },
    completed: { label: 'Completed', tone: 'green' },
    review_requested: { label: 'Review requested', tone: 'sky' },
    won: { label: 'Won', tone: 'green' },
    lost: { label: 'Lost', tone: 'slate' },
  }
  const { label, tone } = map[status]
  return <Badge tone={tone}>{label}</Badge>
}

export function StageBadge({ stage }: { stage: OpportunityStage }) {
  const map: Record<OpportunityStage, { label: string; tone: 'brand' | 'sky' | 'flame' | 'green' | 'amber' | 'slate' }> = {
    new: { label: 'New', tone: 'flame' },
    estimate_sent: { label: 'Estimate sent', tone: 'sky' },
    negotiating: { label: 'Negotiating', tone: 'amber' },
    scheduled: { label: 'Scheduled', tone: 'brand' },
    won: { label: 'Won', tone: 'green' },
    lost: { label: 'Lost', tone: 'slate' },
  }
  const { label, tone } = map[stage]
  return <Badge tone={tone}>{label}</Badge>
}

export function ReviewStatusBadge({ status }: { status: ReviewStatus }) {
  const map: Record<ReviewStatus, { label: string; tone: 'brand' | 'sky' | 'flame' | 'green' | 'amber' | 'slate' }> = {
    not_requested: { label: 'Not requested', tone: 'slate' },
    sent: { label: 'Sent', tone: 'sky' },
    opened: { label: 'Opened', tone: 'brand' },
    completed: { label: 'Completed', tone: 'green' },
    reminder_needed: { label: 'Reminder needed', tone: 'amber' },
  }
  const { label, tone } = map[status]
  return <Badge tone={tone}>{label}</Badge>
}

export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  const map: Record<AppointmentStatus, { label: string; tone: 'brand' | 'sky' | 'flame' | 'green' | 'amber' | 'slate' }> = {
    requested: { label: 'Requested', tone: 'amber' },
    confirmed: { label: 'Confirmed', tone: 'brand' },
    completed: { label: 'Completed', tone: 'green' },
    cancelled: { label: 'Cancelled', tone: 'slate' },
  }
  const { label, tone } = map[status]
  return <Badge tone={tone}>{label}</Badge>
}

/* ---------- Table ---------- */

export function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-white/70 bg-white/90 shadow-card backdrop-blur-sm">
      <table className="w-full min-w-max text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200/80 bg-slate-50/70">
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-3.5 text-xs font-bold tracking-wide text-slate-500 uppercase">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 [&>tr]:transition-colors [&>tr:hover]:bg-brand-50/40">{children}</tbody>
      </table>
    </div>
  )
}

/* ---------- Charts (SVG, dataviz-compliant) ----------
   Series colors use the validated chart tokens in fixed order:
   chart-1 #3058a0 · chart-2 #d3242c · chart-3 #2e83b8 · chart-4 #a3701c
   Rules applied: single axis, thin marks with rounded data-ends, recessive
   grid, hover tooltips, legend for ≥2 series, text in text tokens. */

export const CHART_COLORS = ['#3058a0', '#d3242c', '#2e83b8', '#a3701c'] as const

interface BarDatum {
  label: string
  value: number
}

export function BarChart({ data, ariaLabel, height = 180 }: { data: BarDatum[]; ariaLabel: string; height?: number }) {
  const id = useId()
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(1, ...data.map((d) => d.value))
  const w = 100 / data.length

  return (
    <div className="relative">
      <svg viewBox={`0 0 400 ${height}`} role="img" aria-label={ariaLabel} className="w-full">
        {/* recessive gridlines */}
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1="0" x2="400" y1={height - 24 - f * (height - 40)} y2={height - 24 - f * (height - 40)} stroke="#e2e8f0" strokeWidth="1" />
        ))}
        <line x1="0" x2="400" y1={height - 24} y2={height - 24} stroke="#cbd5e1" strokeWidth="1" />
        {data.map((d, i) => {
          const barH = Math.max(2, (d.value / max) * (height - 40))
          const bw = Math.min(26, 400 * (w / 100) * 0.55)
          const cx = 400 * ((i + 0.5) * w) / 100
          return (
            <g key={d.label}>
              <rect
                x={cx - bw / 2}
                y={height - 24 - barH}
                width={bw}
                height={barH}
                rx="4"
                fill={CHART_COLORS[0]}
                opacity={hover === null || hover === i ? 1 : 0.45}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
              >
                <title>{`${d.label}: ${d.value}`}</title>
              </rect>
              <text x={cx} y={height - 8} textAnchor="middle" fontSize="10" fill="#64748b">
                {d.label.length > 11 ? `${d.label.slice(0, 10)}…` : d.label}
              </text>
              {hover === i && (
                <text x={cx} y={height - 30 - barH} textAnchor="middle" fontSize="11" fontWeight="700" fill="#16233c">
                  {d.value}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <span id={id} className="sr-only">
        {data.map((d) => `${d.label}: ${d.value}`).join(', ')}
      </span>
    </div>
  )
}

interface LineSeries {
  name: string
  values: number[]
}

export function LineChart({
  series,
  labels,
  ariaLabel,
  height = 190,
}: {
  series: LineSeries[]
  labels: string[]
  ariaLabel: string
  height?: number
}) {
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(1, ...series.flatMap((s) => s.values))
  const plotW = 400
  const plotH = height - 44
  const x = (i: number) => (labels.length > 1 ? (i / (labels.length - 1)) * (plotW - 16) + 8 : plotW / 2)
  const y = (v: number) => 12 + (1 - v / max) * plotH

  return (
    <div>
      <svg
        viewBox={`0 0 ${plotW} ${height}`}
        role="img"
        aria-label={ariaLabel}
        className="w-full"
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect()
          const px = ((e.clientX - rect.left) / rect.width) * plotW
          const idx = Math.round(((px - 8) / (plotW - 16)) * (labels.length - 1))
          setHover(Math.max(0, Math.min(labels.length - 1, idx)))
        }}
      >
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1="0" x2={plotW} y1={12 + (1 - f) * plotH} y2={12 + (1 - f) * plotH} stroke="#e2e8f0" strokeWidth="1" />
        ))}
        <line x1="0" x2={plotW} y1={12 + plotH} y2={12 + plotH} stroke="#cbd5e1" strokeWidth="1" />
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1="8" y2={12 + plotH} stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />}
        {series.map((s, si) => (
          <g key={s.name}>
            <polyline
              points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')}
              fill="none"
              stroke={CHART_COLORS[si % CHART_COLORS.length]}
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {hover !== null && s.values[hover] !== undefined && (
              <circle cx={x(hover)} cy={y(s.values[hover])} r="4" fill={CHART_COLORS[si % CHART_COLORS.length]} stroke="#fff" strokeWidth="2" />
            )}
          </g>
        ))}
        {labels.map((l, i) =>
          labels.length <= 8 || i % Math.ceil(labels.length / 8) === 0 ? (
            <text key={l + i} x={x(i)} y={height - 6} textAnchor="middle" fontSize="9" fill="#64748b">
              {l}
            </text>
          ) : null,
        )}
      </svg>
      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
        {series.map((s, si) => (
          <span key={s.name} className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <span className="h-0.5 w-4 rounded-full" style={{ background: CHART_COLORS[si % CHART_COLORS.length] }} aria-hidden="true" />
            {s.name}
            {hover !== null && s.values[hover] !== undefined && (
              <span className="font-bold text-slate-700">· {s.values[hover]}</span>
            )}
          </span>
        ))}
        {hover !== null && <span className="text-xs text-slate-500">({labels[hover]})</span>}
      </div>
      <span className="sr-only">
        {series.map((s) => `${s.name}: ${labels.map((l, i) => `${l} ${s.values[i] ?? 0}`).join(', ')}`).join('. ')}
      </span>
    </div>
  )
}
