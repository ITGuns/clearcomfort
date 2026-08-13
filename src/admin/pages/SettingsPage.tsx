import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  BarChart3,
  Bot,
  Building2,
  CalendarClock,
  Mail,
  MessageSquareText,
  ShieldAlert,
  Star,
  TriangleAlert,
} from 'lucide-react'
import { BUSINESS } from '@/lib/constants'
import { db, useConfig } from '@/lib/store/db'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Field'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import { Card, PageHeader } from '../components'

/* ---------- Integration definitions (page-local) ---------- */

interface IntegrationDef {
  key: string
  name: string
  icon: LucideIcon
  description: string
  inputLabel: string
  placeholder: string
}

const INTEGRATIONS: IntegrationDef[] = [
  {
    key: 'sms',
    name: 'SMS provider',
    icon: MessageSquareText,
    description: 'Connecting Twilio (or similar) lets missed-call text-back, review requests, and appointment reminders actually send.',
    inputLabel: 'Account SID / API endpoint',
    placeholder: 'e.g. https://api.twilio.com/… or AC…',
  },
  {
    key: 'email',
    name: 'Email provider',
    icon: Mail,
    description: 'Connecting SendGrid, Postmark, or SMTP enables lead notifications, follow-up emails, and review request emails.',
    inputLabel: 'API key ID / endpoint',
    placeholder: 'e.g. https://api.sendgrid.com/v3/…',
  },
  {
    key: 'calendar',
    name: 'Calendar sync',
    icon: CalendarClock,
    description: 'Connecting Google Calendar or Housecall Pro keeps appointment requests in sync with the real schedule.',
    inputLabel: 'Calendar ID / endpoint',
    placeholder: 'e.g. clearcomfortnc@gmail.com',
  },
  {
    key: 'analytics',
    name: 'Analytics',
    icon: BarChart3,
    description: 'Connecting GA4 or Plausible sends site events to a real analytics property instead of this browser only.',
    inputLabel: 'Measurement ID / domain',
    placeholder: 'e.g. G-XXXXXXXXXX or plausible.io/…',
  },
  {
    key: 'ai_assistant',
    name: 'AI assistant backend',
    icon: Bot,
    description: 'Connecting an assistant API endpoint powers the website chat with real answers instead of the scripted demo flow.',
    inputLabel: 'Assistant API endpoint',
    placeholder: 'e.g. https://api.example.com/assistant',
  },
]

/* ---------- Section building blocks ---------- */

function SectionTitle({ children }: { children: string }) {
  return <h2 className="mb-3 text-xs font-bold tracking-wide text-slate-400 uppercase">{children}</h2>
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-bold tracking-wide text-slate-400 uppercase">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold text-slate-700">{value}</dd>
    </div>
  )
}

function IntegrationCard({ def }: { def: IntegrationDef }) {
  const toast = useToast()
  const stored = useConfig<string>(`integration_${def.key}`, '')
  const [draft, setDraft] = useState<string | null>(null)
  const value = draft ?? stored
  const dirty = draft !== null && draft.trim() !== stored
  // Reflects the saved config only — a stored value is never a live connection.
  const configured = stored.trim().length > 0

  function save() {
    db.setConfig(`integration_${def.key}`, value.trim())
    setDraft(null)
    toast(`${def.name} config saved locally. Features stay in demo mode until a real backend uses it.`, 'info')
  }

  const Icon = def.icon
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <Icon className="size-4.5" aria-hidden="true" />
          </span>
          <h3 className="font-display text-sm font-extrabold text-brand-950">{def.name}</h3>
        </div>
        <span title={configured ? 'A value is saved in local config — not a live connection.' : 'No value saved yet.'}>
          <Badge tone={configured ? 'sky' : 'slate'}>{configured ? 'Configured' : 'Not connected'}</Badge>
        </span>
      </div>
      <p className="text-xs leading-relaxed text-slate-500">{def.description}</p>
      <Input
        label={def.inputLabel}
        placeholder={def.placeholder}
        value={value}
        onChange={(e) => setDraft(e.target.value)}
        hint={stored ? 'A value is stored in this browser’s local config.' : undefined}
      />
      <div className="flex items-center justify-end">
        <Button size="sm" variant="outline" onClick={save} disabled={!dirty}>
          Save
        </Button>
      </div>
      <p className="rounded-lg bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-800">
        {configured
          ? '“Configured” only means a value is stored in local config — nothing was connected or verified, and this feature stays in demo mode until a real backend uses it.'
          : 'Saving stores this value in local config only — features stay in demo mode until a real backend uses it.'}
      </p>
    </Card>
  )
}

/* ---------- Page ---------- */

export default function SettingsPage() {
  const toast = useToast()
  const storedReviewUrl = useConfig<string>('googleReviewUrl', BUSINESS.googleReviewUrl)
  const [reviewDraft, setReviewDraft] = useState<string | null>(null)
  const reviewValue = reviewDraft ?? storedReviewUrl
  const reviewDirty = reviewDraft !== null && reviewDraft.trim() !== storedReviewUrl

  function saveReviewUrl() {
    db.setConfig('googleReviewUrl', reviewValue.trim())
    setReviewDraft(null)
    toast('Review destination URL saved. The Reviews page will use this link for new requests.', 'info')
  }

  function resetDemoData() {
    const ok = window.confirm(
      'Reset all dashboard data? This clears every lead, opportunity, conversation, appointment, and review request stored in this browser and restores the demo seed. It also erases the integration values and review URL saved on this page — they go back to their defaults.',
    )
    if (!ok) return
    db.reset()
    toast('Demo data restored')
  }

  function clearAllData() {
    const ok = window.confirm(
      'Start empty? This deletes every lead, opportunity, conversation, appointment and review request in this browser plus the analytics event log, and does NOT restore the demo seed. Automation rules, the content registry, the integration values and the review URL saved on this page are kept.',
    )
    if (!ok) return
    db.clear()
    toast('All data cleared — the dashboard is now empty.', 'info')
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description="Business identity, integration wiring, and demo-data controls. Everything on this page is stored in this browser only."
      />

      <div className="space-y-8">
        {/* 1 — Business profile */}
        <section>
          <SectionTitle>Business profile</SectionTitle>
          <Card>
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Building2 className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <dl className="grid gap-4 sm:grid-cols-2">
                  <ProfileRow label="Business name" value={BUSINESS.name} />
                  <ProfileRow label="Phone" value={BUSINESS.phone} />
                  <ProfileRow label="Email" value={BUSINESS.email} />
                  <ProfileRow label="Mailing address" value={BUSINESS.mailingAddress} />
                </dl>
                <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-500">
                  Business identity lives in <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px] text-slate-600">src/lib/constants.ts</code> so
                  the whole site stays consistent. Edit it there to update the header, footer, contact pages, and this dashboard at once.
                </p>
              </div>
            </div>
          </Card>
        </section>

        {/* 2 — Integrations */}
        <section>
          <SectionTitle>Integrations</SectionTitle>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {INTEGRATIONS.map((def) => (
              <IntegrationCard key={def.key} def={def} />
            ))}
          </div>
        </section>

        {/* 3 — Review destination */}
        <section>
          <SectionTitle>Review destination</SectionTitle>
          <Card className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <Star className="size-4.5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-sm font-extrabold text-brand-950">Google review URL</h3>
            </div>
            <p className="text-xs leading-relaxed text-slate-500">
              The link customers are sent to when a review request goes out. The Reviews page reads this same setting.
            </p>
            <Input
              label="Review destination URL"
              type="url"
              placeholder="https://g.page/r/…"
              value={reviewValue}
              onChange={(e) => setReviewDraft(e.target.value)}
            />
            <div className="flex items-center justify-end">
              <Button size="sm" variant="outline" onClick={saveReviewUrl} disabled={!reviewDirty}>
                Save
              </Button>
            </div>
          </Card>
        </section>

        {/* 4 — Danger zone */}
        <section>
          <SectionTitle>Danger zone</SectionTitle>
          <Card className="border-flame-200">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-flame-50 text-flame-600">
                <TriangleAlert className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="font-display text-sm font-extrabold text-brand-950">Dashboard data</h3>
                <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-500">
                  All dashboard data — leads, opportunities, conversations, appointments, review requests, content and settings — lives in
                  this browser’s localStorage. Nothing on any server is affected, because there is no server.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white/70 p-4">
                <div>
                  <h4 className="font-display text-sm font-bold text-brand-950">Start empty</h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    Empties leads, opportunities, conversations, appointments, review requests and the analytics event log — no demo records
                    come back. Automation rules, content, and the integration values and review URL saved above are all kept. Then submit the
                    website form or chat with the assistant and watch real records land here.
                  </p>
                </div>
                <Button size="sm" variant="primary" onClick={clearAllData}>
                  Clear all data
                </Button>
              </div>

              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white/70 p-4">
                <div>
                  <h4 className="font-display text-sm font-bold text-brand-950">Restore the samples</h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    Wipes current data and puts the original demo records back, so the dashboard is populated for a walkthrough. This one also
                    erases the integration values and review URL saved above — they return to their defaults.
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={resetDemoData}>
                  Reset demo data
                </Button>
              </div>
            </div>
          </Card>
        </section>

        {/* 5 — Security notes */}
        <section>
          <SectionTitle>Security notes</SectionTitle>
          <Card>
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <ShieldAlert className="size-5" aria-hidden="true" />
              </span>
              <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-600">
                <li>The dashboard login is a client-side demo gate only — anyone with the code can bypass it.</li>
                <li>Replace it with real server-side authentication before this dashboard handles customer data in production.</li>
                <li>
                  Never expose API keys in frontend code. The config values on this page are for demo wiring only — real credentials belong in a
                  server-side environment, never in the browser.
                </li>
              </ul>
            </div>
          </Card>
        </section>
      </div>
    </>
  )
}
