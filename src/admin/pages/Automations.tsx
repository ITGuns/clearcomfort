import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, FlaskConical, Mail, MessageSquareText, MessagesSquare, Pencil, Phone, PhoneMissed, Save, TriangleAlert, Zap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Card, EmptyState, PageHeader } from '../components'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Field'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { db, newId, useCollection, useConfig } from '@/lib/store/db'
import { DEFAULT_MISSED_CALL_CONFIG } from '@/lib/store/seed'
import { track } from '@/lib/analytics'
import type { AutomationRule, Channel, Conversation, Lead, MissedCallConfig } from '@/lib/types'

const CHANNEL_META: Record<Channel, { label: string; tone: 'brand' | 'sky' | 'green' | 'slate'; icon: LucideIcon }> = {
  sms: { label: 'SMS', tone: 'sky', icon: MessageSquareText },
  email: { label: 'Email', tone: 'brand', icon: Mail },
  chat: { label: 'Chat', tone: 'green', icon: MessagesSquare },
  phone: { label: 'Phone', tone: 'slate', icon: Phone },
}

const PLACEHOLDERS = [
  { token: '{name}', meaning: 'Customer’s first name' },
  { token: '{service}', meaning: 'Requested service (e.g. HVAC Repair)' },
  { token: '{review_link}', meaning: 'Google review link from Settings' },
] as const

function fillTemplate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => vars[key] ?? match)
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (next: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
        checked ? 'bg-brand-600' : 'bg-slate-300'
      }`}
    >
      <span
        aria-hidden="true"
        className={`inline-block size-4.5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-[23px]' : 'translate-x-[3px]'}`}
      />
    </button>
  )
}

export default function Automations() {
  const toast = useToast()
  const savedConfig = useConfig<MissedCallConfig>('missedCall', DEFAULT_MISSED_CALL_CONFIG)
  const rules = useCollection<AutomationRule>('automations')
  const [draft, setDraft] = useState<MissedCallConfig>(savedConfig)
  const [editing, setEditing] = useState<AutomationRule | null>(null)
  const [templateDraft, setTemplateDraft] = useState('')

  const dirty = JSON.stringify(draft) !== JSON.stringify(savedConfig)
  const enabledCount = rules.filter((r) => r.enabled).length

  function saveMissedCall() {
    db.setConfig('missedCall', draft)
    track('missed_call_config_saved')
    toast('Missed-call settings saved locally — texts only go out once an SMS provider is connected in Settings.')
  }

  function simulateMissedCall() {
    const now = new Date().toISOString()
    const lead: Lead = {
      id: newId('lead'),
      name: 'Simulated Caller',
      email: '',
      phone: '(919) 555-0100',
      service: 'General Inquiry',
      propertyType: null,
      description: 'Simulated missed call created from the Automation page to preview the text-back flow.',
      preferredTime: '',
      source: 'missed_call_textback',
      status: 'new',
      assignedTo: null,
      tags: ['simulation'],
      notes: [],
      activity: [{ at: now, text: 'Simulated missed call — automated text-back queued locally (demo, not sent)' }],
      createdAt: now,
      updatedAt: now,
      demo: true,
    }
    const conversation: Conversation = {
      id: newId('conv'),
      leadId: lead.id,
      channel: 'sms',
      subject: 'Missed-call text-back (simulation)',
      status: 'open',
      createdAt: now,
      demo: true,
      messages: [
        {
          at: now,
          from: 'system',
          text: `Simulated missed call from (919) 555-0100 — text-back queued after ${draft.delaySeconds}s delay. No SMS provider connected, so nothing was actually sent.`,
        },
        {
          at: now,
          from: 'business',
          text: fillTemplate(draft.replyTemplate, { name: 'Simulated Caller', service: 'General Inquiry' }),
        },
      ],
    }
    db.upsert('leads', lead)
    db.upsert('conversations', conversation)
    track('missed_call_simulated')
    toast('Simulation created — see Leads & Conversations.')
  }

  function toggleRule(rule: AutomationRule) {
    const next = { ...rule, enabled: !rule.enabled }
    db.upsert('automations', next)
    toast(`“${rule.name}” ${next.enabled ? 'enabled' : 'paused'} — demo mode, messages are queued locally and never sent.`, 'info')
  }

  function openEditor(rule: AutomationRule) {
    setEditing(rule)
    setTemplateDraft(rule.template)
  }

  function saveTemplate() {
    if (!editing) return
    db.upsert('automations', { ...editing, template: templateDraft })
    toast(`Template for “${editing.name}” saved locally.`)
    setEditing(null)
  }

  return (
    <>
      <PageHeader
        title="Automation"
        description="Rules that respond to leads automatically. Everything runs in demo mode until SMS/email providers are connected."
      />

      {/* Featured: missed-call text-back */}
      <Card className="border-brand-200">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <PhoneMissed className="size-5.5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-lg font-extrabold text-brand-950">Missed-call text-back</h2>
              <p className="mt-1 max-w-xl text-sm text-slate-500">
                When a call goes unanswered, an automated text goes out so the lead isn’t lost.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span className={`text-xs font-bold tracking-wide uppercase ${draft.enabled ? 'text-brand-700' : 'text-slate-400'}`}>
              {draft.enabled ? 'On' : 'Off'}
            </span>
            <Toggle checked={draft.enabled} onChange={(v) => setDraft({ ...draft, enabled: v })} label="Missed-call text-back enabled" />
          </div>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_260px]">
          <Textarea
            label="Reply template"
            hint="Sent to the caller’s number after the delay. Supports {name} when the caller is known."
            rows={4}
            value={draft.replyTemplate}
            onChange={(e) => setDraft({ ...draft, replyTemplate: e.target.value })}
          />
          <div className="space-y-4">
            <Input
              label="Delay before text (seconds)"
              type="number"
              min={0}
              step={5}
              value={draft.delaySeconds}
              onChange={(e) => setDraft({ ...draft, delaySeconds: Math.max(0, Number(e.target.value) || 0) })}
            />
            <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={draft.businessHoursOnly}
                onChange={(e) => setDraft({ ...draft, businessHoursOnly: e.target.checked })}
                className="mt-0.5 size-4 rounded border-slate-300 accent-brand-600"
              />
              <span>
                <span className="font-semibold">Business hours only</span>
                <span className="block text-xs text-slate-500">Only text back during open hours.</span>
              </span>
            </label>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
          <Button size="sm" variant="secondary" onClick={saveMissedCall} disabled={!dirty}>
            <Save className="size-4" aria-hidden="true" />
            Save settings
          </Button>
          <Button size="sm" variant="outline" onClick={simulateMissedCall}>
            <FlaskConical className="size-4" aria-hidden="true" />
            Simulate missed call
          </Button>
          <p className="text-xs text-slate-400">
            Simulation only — creates a demo lead and SMS thread so you can preview the flow. No real text is sent.
          </p>
        </div>
      </Card>

      {/* Demo-mode banner */}
      <div className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
        <TriangleAlert className="mt-0.5 size-4.5 shrink-0 text-amber-600" aria-hidden="true" />
        <p>
          <strong className="font-bold">No SMS/email provider is connected</strong> — rules run in demo mode and messages are never
          actually sent. Connect providers in{' '}
          <Link to="/admin/settings" className="font-bold underline underline-offset-2 hover:text-amber-900">
            Settings
          </Link>
          .
        </p>
      </div>

      {/* Automation rules */}
      <div className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-extrabold text-brand-950">Automation rules</h2>
        <p className="text-sm text-slate-500">
          {enabledCount} of {rules.length} enabled
        </p>
      </div>

      {rules.length === 0 ? (
        <EmptyState title="No automation rules" hint="Reset demo data in Settings to restore the starter rules." />
      ) : (
        <div className="space-y-3">
          {rules.map((rule) => {
            const channel = CHANNEL_META[rule.channel]
            const ChannelIcon = channel.icon
            return (
              <Card key={rule.id} className={rule.enabled ? '' : 'opacity-75'}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-sm font-extrabold text-brand-950">{rule.name}</h3>
                      <Badge tone={channel.tone}>
                        <ChannelIcon className="size-3" aria-hidden="true" />
                        {channel.label}
                      </Badge>
                      {rule.requiresIntegration && (
                        <Badge tone="amber">
                          <TriangleAlert className="size-3" aria-hidden="true" />
                          needs integration
                        </Badge>
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Zap className="size-3.5 text-slate-400" aria-hidden="true" />
                        {rule.trigger}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="size-3.5 text-slate-400" aria-hidden="true" />
                        {rule.delay}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <Button size="sm" variant="ghost" onClick={() => openEditor(rule)}>
                      <Pencil className="size-4" aria-hidden="true" />
                      Edit template
                    </Button>
                    <Toggle checked={rule.enabled} onChange={() => toggleRule(rule)} label={`${rule.name} enabled`} />
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Template editor */}
      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing ? `Edit template — ${editing.name}` : 'Edit template'}>
        {editing && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <Badge tone={CHANNEL_META[editing.channel].tone}>{CHANNEL_META[editing.channel].label}</Badge>
              <span>{editing.trigger}</span>
              <span aria-hidden="true">·</span>
              <span>{editing.delay}</span>
            </div>
            <Textarea
              label="Message template"
              rows={6}
              value={templateDraft}
              onChange={(e) => setTemplateDraft(e.target.value)}
            />
            <div className="rounded-xl bg-slate-50 px-4 py-3">
              <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">Placeholders</p>
              <ul className="mt-2 space-y-1.5">
                {PLACEHOLDERS.map((p) => (
                  <li key={p.token} className="flex items-baseline gap-2 text-xs text-slate-600">
                    <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-brand-700 ring-1 ring-slate-200">
                      {p.token}
                    </code>
                    {p.meaning}
                  </li>
                ))}
              </ul>
            </div>
            {editing.requiresIntegration && (
              <p className="rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
                This rule needs an SMS/email integration (configured in Settings) before messages actually send. Until then, edits are
                saved locally and used in demo previews only.
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button size="sm" variant="secondary" onClick={saveTemplate}>
                <Save className="size-4" aria-hidden="true" />
                Save template
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
