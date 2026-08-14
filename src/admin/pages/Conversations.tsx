import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Archive, ArrowLeft, Mail, MessageCircle, Phone, RotateCcw, Send, Smartphone } from 'lucide-react'
import type { Channel, Conversation, ConversationMessage, Lead } from '@/lib/types'
import { db, useCollection } from '@/lib/store/db'
import { Card, DemoBadge, EmptyState, PageHeader } from '../components'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Field'
import { useToast } from '@/components/ui/Toast'

const CHANNEL_META: Record<Channel, { label: string; icon: LucideIcon }> = {
  chat: { label: 'Chat', icon: MessageCircle },
  sms: { label: 'SMS', icon: Smartphone },
  email: { label: 'Email', icon: Mail },
  phone: { label: 'Phone', icon: Phone },
}

const CHANNELS: Channel[] = ['chat', 'sms', 'email', 'phone']

type StatusFilter = 'all' | 'open' | 'closed'

function lastMessageAt(c: Conversation): string {
  return c.messages.length > 0 ? c.messages[c.messages.length - 1].at : c.createdAt
}

function timeAgo(iso: string): string {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function fmtStamp(iso: string): string {
  const d = new Date(iso)
  return `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })}`
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
        active ? 'bg-brand-600 text-white shadow-sm' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-brand-50 hover:text-brand-800'
      }`}
    >
      {children}
    </button>
  )
}

function MessageBubble({ message }: { message: ConversationMessage }) {
  if (message.from === 'system') {
    return (
      <div className="mx-auto max-w-[85%] text-center">
        <p className="text-xs italic text-slate-400">{message.text}</p>
        <p className="mt-0.5 text-[10px] text-slate-300">{fmtStamp(message.at)}</p>
      </div>
    )
  }
  const isCustomer = message.from === 'customer'
  const senderLabel = isCustomer ? 'Customer' : message.from === 'assistant' ? 'Comfort assistant' : 'Clear Comfort'
  return (
    <div className={`flex flex-col ${isCustomer ? 'items-start' : 'items-end'}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed sm:max-w-[75%] ${
          isCustomer ? 'rounded-bl-sm bg-slate-100 text-slate-800' : 'rounded-br-sm bg-brand-600 text-white'
        }`}
      >
        {message.text}
      </div>
      <p className="mt-1 text-[10px] font-semibold text-slate-400">
        {senderLabel} · {fmtStamp(message.at)}
      </p>
    </div>
  )
}

export default function Conversations() {
  const conversations = useCollection<Conversation>('conversations')
  const leads = useCollection<Lead>('leads')
  const toast = useToast()

  const [channelFilter, setChannelFilter] = useState<'all' | Channel>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const threadRef = useRef<HTMLDivElement>(null)

  const leadName = (leadId: string | null): string => {
    if (!leadId) return 'No linked lead'
    return leads.find((l) => l.id === leadId)?.name ?? 'Unknown lead'
  }

  const filtered = conversations
    .filter((c) => (channelFilter === 'all' ? true : c.channel === channelFilter))
    .filter((c) => (statusFilter === 'all' ? true : c.status === statusFilter))
    .sort((a, b) => lastMessageAt(b).localeCompare(lastMessageAt(a)))

  const selected = selectedId ? (conversations.find((c) => c.id === selectedId) ?? null) : null
  const openCount = conversations.filter((c) => c.status === 'open').length
  // No threads at all is a different problem from "filters hide everything" — the two cases need different advice.
  const isEmpty = conversations.length === 0

  useEffect(() => {
    const el = threadRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [selectedId, selected?.messages.length])

  // Reply drafts must not leak between threads.
  useEffect(() => {
    setDraft('')
  }, [selectedId])

  function handleSend(e: FormEvent) {
    e.preventDefault()
    if (!selected || selected.status === 'closed') return
    const text = draft.trim()
    if (!text) return
    const message: ConversationMessage = { at: new Date().toISOString(), from: 'business', text }
    db.upsert<Conversation>('conversations', { ...selected, messages: [...selected.messages, message] })
    setDraft('')
    // Website chat is genuinely two-way: the visitor's widget polls this thread
    // and shows the reply. The other channels are not wired to any provider, so
    // saying "sent" for them would be a lie.
    if (selected.channel === 'chat') {
      toast('Reply sent — it appears in their chat window if they still have the site open.', 'success')
    } else {
      toast(`Reply saved to the thread. Nothing was sent — ${selected.channel} has no provider connected.`, 'info')
    }
  }

  function toggleStatus(c: Conversation) {
    const status = c.status === 'open' ? 'closed' : 'open'
    db.upsert<Conversation>('conversations', { ...c, status })
    toast(status === 'closed' ? 'Conversation closed.' : 'Conversation reopened.', 'success')
  }

  const channelCount = (ch: Channel) => conversations.filter((c) => c.channel === ch).length

  return (
    <>
      <PageHeader
        title="Conversations"
        description={`Unified inbox across chat, SMS, email, and phone. ${isEmpty ? '' : `${openCount} open. `}Website chat is live two-way — replies reach the visitor while they have the site open. SMS and email have no provider connected, so replies there are only saved.`}
      />

      <div className={`grid items-start gap-4 ${isEmpty ? '' : 'lg:grid-cols-[320px_1fr]'}`}>
        {/* ---------- Left: filters + conversation list ---------- */}
        <div className={selected ? 'hidden lg:block' : ''}>
          {isEmpty ? (
            /* Nothing to filter and nothing to select — one page-level empty state that names how threads get created. */
            <>
              <EmptyState
                title="No conversations yet"
                hint="A thread appears the moment a visitor sends their first message to the Comfort Assistant — the bubble in the bottom-right corner of the public site."
              />
              <p className="mx-auto mt-3 max-w-md text-center text-xs leading-relaxed text-slate-500">
                You can reply here and the visitor sees it in their chat window, so you can step in while they are
                still reading the site.
              </p>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-1.5">
                <FilterChip active={channelFilter === 'all'} onClick={() => setChannelFilter('all')}>
                  All ({conversations.length})
                </FilterChip>
                {CHANNELS.map((ch) => {
                  const Icon = CHANNEL_META[ch].icon
                  return (
                    <FilterChip key={ch} active={channelFilter === ch} onClick={() => setChannelFilter(ch)}>
                      <Icon className="size-3.5" aria-hidden="true" />
                      {CHANNEL_META[ch].label} ({channelCount(ch)})
                    </FilterChip>
                  )
                })}
              </div>
              <div className="mt-2 inline-flex rounded-full bg-slate-100 p-0.5" role="group" aria-label="Filter by open or closed">
                {(['all', 'open', 'closed'] as StatusFilter[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatusFilter(s)}
                    aria-pressed={statusFilter === s}
                    className={`rounded-full px-3 py-1 text-xs font-bold capitalize transition-colors ${
                      statusFilter === s ? 'bg-white text-brand-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card">
                {filtered.length === 0 ? (
                  <div className="p-3">
                    <EmptyState title="No conversations match" hint="Try a different channel or status filter." />
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {filtered.map((c) => {
                      const Icon = CHANNEL_META[c.channel].icon
                      const last = c.messages[c.messages.length - 1]
                      const active = c.id === selectedId
                      return (
                        <li key={c.id}>
                          <button
                            type="button"
                            onClick={() => setSelectedId(c.id)}
                            className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                              active ? 'bg-brand-50/70' : 'hover:bg-slate-50'
                            }`}
                            aria-current={active ? 'true' : undefined}
                          >
                            <span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${active ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-500'}`}>
                              <Icon className="size-4" aria-hidden="true" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-baseline justify-between gap-2">
                                <span className="truncate text-sm font-bold text-brand-950">{c.subject}</span>
                                <span className="shrink-0 text-[11px] text-slate-400">{timeAgo(lastMessageAt(c))}</span>
                              </span>
                              <span className="mt-0.5 block truncate text-xs text-slate-500">
                                <span className="font-semibold text-slate-600">{leadName(c.leadId)}</span>
                                {last ? ` — ${last.text}` : ''}
                              </span>
                              <span className="mt-1.5 flex items-center gap-1.5">
                                <Badge tone={c.status === 'open' ? 'green' : 'slate'}>{c.status === 'open' ? 'Open' : 'Closed'}</Badge>
                                <DemoBadge show={c.demo} />
                              </span>
                            </span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>

        {/* ---------- Right: selected thread (stays out of the way while the inbox is empty) ---------- */}
        <div className={selected ? '' : isEmpty ? 'hidden' : 'hidden lg:block'}>
          {!selected ? (
            isEmpty ? null : (
              <EmptyState title="Select a conversation" hint="Pick a thread on the left to read the full message history and reply." />
            )
          ) : (
            <Card>
              <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-4">
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
                  aria-label="Back to conversation list"
                >
                  <ArrowLeft className="size-4.5" aria-hidden="true" />
                </button>
                {(() => {
                  const Icon = CHANNEL_META[selected.channel].icon
                  return (
                    <span className="flex size-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                      <Icon className="size-4.5" aria-hidden="true" />
                    </span>
                  )
                })()}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-extrabold text-brand-950">{selected.subject}</p>
                  <p className="text-xs text-slate-500">
                    {leadName(selected.leadId)} · {CHANNEL_META[selected.channel].label} · started{' '}
                    {new Date(selected.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                </div>
                <Badge tone={selected.status === 'open' ? 'green' : 'slate'}>{selected.status === 'open' ? 'Open' : 'Closed'}</Badge>
                <DemoBadge show={selected.demo} />
                <Button variant="outline" size="sm" onClick={() => toggleStatus(selected)}>
                  {selected.status === 'open' ? (
                    <>
                      <Archive className="size-4" aria-hidden="true" /> Close
                    </>
                  ) : (
                    <>
                      <RotateCcw className="size-4" aria-hidden="true" /> Reopen
                    </>
                  )}
                </Button>
              </div>

              <div ref={threadRef} className="flex max-h-[52vh] min-h-48 flex-col gap-4 overflow-y-auto py-4 pr-1">
                {selected.messages.length === 0 ? (
                  <EmptyState title="No messages yet" hint="Send the first reply below." />
                ) : (
                  selected.messages.map((m, i) => <MessageBubble key={`${m.at}-${i}`} message={m} />)
                )}
              </div>

              <form onSubmit={handleSend} className="border-t border-slate-100 pt-4">
                <Textarea
                  label="Reply"
                  rows={3}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={selected.status === 'closed' ? 'Reopen this conversation to reply.' : `Reply to ${leadName(selected.leadId)}…`}
                  disabled={selected.status === 'closed'}
                  hint={
                    selected.status === 'closed'
                      ? 'This conversation is closed — reopen it to reply.'
                      : selected.channel === 'chat'
                        ? 'Appears in their chat window within a few seconds, while they have the site open.'
                        : `Saved to the thread only — ${selected.channel} has no provider connected, so nothing is sent.`
                  }
                />
                <div className="mt-3 flex justify-end">
                  <Button type="submit" size="sm" disabled={selected.status === 'closed' || draft.trim() === ''}>
                    <Send className="size-4" aria-hidden="true" /> Send reply
                  </Button>
                </div>
              </form>
            </Card>
          )}
        </div>
      </div>
    </>
  )
}
