import { useEffect, useRef, useState } from 'react'
import { MessageCircle, Send, Sparkles, UserRound, X } from 'lucide-react'
import { BUSINESS, PRIMARY_AREAS } from '@/lib/constants'
import { FAQS } from '@/lib/content/faqs'
import { attachConversation, createLead, deliverLead, validateContact } from '@/lib/store/leads'
import { currentToken, ensureThread, fetchMessages, linkToLead, sendMessage } from '@/lib/store/visitorChat'
import type { VisitorMessage } from '@/lib/store/visitorChat'
import { track } from '@/lib/analytics'
import type { ConversationMessage } from '@/lib/types'

/**
 * AI Home Comfort Assistant.
 *
 * Currently a transparent, rule-based guide grounded ONLY in the site's own
 * content (services, FAQ, service areas). It never invents pricing, policies,
 * availability, or diagnoses.
 *
 * INTEGRATION POINT: to upgrade to a real LLM assistant, route `answerFor()`
 * through a server-side endpoint that calls your AI provider with the site
 * knowledge base — keep the client contract (text in, reply + chips out).
 */

interface ChatMsg {
  /** `business` is a real person on the staff dashboard replying live. */
  from: 'assistant' | 'customer' | 'business'
  text: string
  chips?: string[]
}

type CaptureStep = null | 'name' | 'phone' | 'email' | 'time'

/**
 * The stored thread also carries 'system' notes, which have no bubble style of
 * their own and read as the assistant speaking. Everything else maps directly.
 */
const uiSender = (from: VisitorMessage['from']): ChatMsg['from'] =>
  from === 'customer' ? 'customer' : from === 'business' ? 'business' : 'assistant'

const GREETING: ChatMsg = {
  from: 'assistant',
  text: 'Hi! I’m the Clear Comfort assistant. I can point you to the right service, answer common questions, or take a service request for the team. What’s going on at your place?',
  chips: ['AC isn’t cooling', 'No heat', 'Plumbing leak', 'Water heater trouble', 'Something else'],
}

interface Rule {
  test: RegExp
  reply: string
  chips?: string[]
  service?: string
}

const RULES: Rule[] = [
  {
    test: /\b(ac|a\/c|air.?condition|cool|cold air|blowing warm|freon|refrigerant)\b/i,
    service: 'HVAC Repair',
    reply:
      'That sounds like a job for our HVAC repair team. Common signs like warm air, weak airflow, or unusual noises usually mean the system needs a professional look — I can’t diagnose it from here, but the team can. Want me to take a service request, or you can call/text (919) 616-4625.',
    chips: ['Request HVAC repair', 'HVAC tips first'],
  },
  {
    /* Must run before the heating rule so "water heater …" never routes to HVAC. */
    test: /\b(water heater|hot water|no hot|lukewarm)\b/i,
    service: 'Water Heater Repair',
    reply:
      'Water heater trouble — inconsistent temperature, rumbling or popping noises, discolored water, or pooling around the base — is worth prompt attention before it becomes water damage. Our team repairs heating elements, pilot lights, valves, anode rods and more. Shall I take a request?',
    chips: ['Request water heater repair', 'Repair vs replace?'],
  },
  {
    test: /\b(heat|heating|heater|furnace|no heat|warm(?!.*water))\b/i,
    service: 'HVAC Repair',
    reply:
      'No heat is no fun. Quick things worth checking: thermostat settings, the circuit breaker, and the air filter — a clogged filter can shut a system down. If that doesn’t fix it, our team can diagnose and repair it. Want me to set up a request?',
    chips: ['Request heating repair', 'Talk to a human'],
  },
  {
    test: /\b(repair vs replace|replace my water heater|how old)\b/i,
    reply:
      'Rule of thumb from our FAQ: if the water heater is only a couple of years old with small issues, a repair is probably best. Around 10–15 years old with frequent problems, it’s likely time to consider replacement. A technician can confirm which makes sense for your unit.',
    chips: ['Request water heater repair'],
  },
  {
    test: /\b(leak|drip|burst|flood)\b/i,
    service: 'Plumbing Repair',
    reply:
      'Even small leaks are worth addressing quickly before they turn into larger problems. Our plumbing repair team handles leaks, pipe issues, fixtures and more. Want me to take a request? If water is actively flooding, shut off the supply valve and call (919) 616-4625 right away.',
    chips: ['Request plumbing repair'],
  },
  {
    test: /\b(clog|drain|toilet|sink|garbage disposal|disposal|backed? up)\b/i,
    service: 'Plumbing Repair',
    reply:
      'Frequent clogs are often buildup from grease, soap scum or hair — sometimes tree roots or older pipes. Our plumbers can find the real cause and fix it for good. Want me to set up a plumbing repair request?',
    chips: ['Request plumbing repair'],
  },
  {
    test: /\b(filter|filtration|drinking water|water quality|well water|reverse osmosis|purif)\b/i,
    service: 'Water Filtration',
    reply:
      'We offer whole-house filtration, under-sink filters, reverse osmosis systems, and UV purifiers (a must for well water). The team assesses your water and recommends the right fit — no upsells. Want to request an assessment?',
    chips: ['Request water assessment'],
  },
  {
    test: /\b(crawl ?space|encapsulat|vapor barrier|dehumidif|duct)\b/i,
    service: 'Crawl Space Services',
    reply:
      'Our crawl space services cover encapsulation, moisture barriers, dehumidifier installation, and ductwork replacement — good for preventing mold, cutting energy costs, and improving indoor air quality. Shall I request an assessment for you?',
    chips: ['Request crawl space assessment'],
  },
  {
    test: /\b(backflow)\b/i,
    service: 'Backflow Services',
    reply:
      'Backflow testing checks that the connection between drinking water and non-potable water is keeping them separated — recommended at least once a year. We offer it through our sister company, Cary Backflow. Want me to set up a request?',
    chips: ['Request backflow testing'],
  },
  {
    test: /\b(maintenance|tune.?up|6-?c|check.?up)\b/i,
    service: 'HVAC Maintenance',
    reply:
      'Smart move — annual maintenance keeps systems efficient. Our “6-C” plan covers: clean coils, check refrigerant charge, check electrical connections, clean blower wheel, clean burner, and condensate lines vacuumed. Want me to request it for you?',
    chips: ['Request maintenance'],
  },
  {
    test: /\b(price|cost|how much|estimate|quote|fee)\b/i,
    reply:
      'I don’t have pricing to share — costs genuinely depend on the specific job. The team provides cost estimates before work begins, so you’ll know what to expect. Want me to set up a request so they can give you a real number?',
    chips: ['Request an estimate', 'Talk to a human'],
  },
  {
    test: /\b(area|serve|location|where|city|cities)\b/i,
    reply: `We serve ${PRIMARY_AREAS.join(', ')} and the surrounding Triangle-area communities, including Cary, Morrisville, Raleigh and Durham.`,
    chips: ['Request service'],
  },
  {
    test: /\b(hour|open|emergency|weekend|tonight|right now|urgent)\b/i,
    reply:
      'For anything urgent, the fastest way to reach the team is calling or texting (919) 616-4625 — I can’t check real-time availability from here. I can also log a request so they follow up as soon as possible.',
    chips: ['Request service', 'Call (919) 616-4625'],
  },
  {
    test: /\b(review|google|feedback)\b/i,
    reply: 'We’d love that! You can leave a review from the “Review Us on Google” link at the top of the page. Thank you!',
  },
  {
    test: /\b(human|person|call me|talk|phone)\b/i,
    reply: `Absolutely — call or text the team directly at ${BUSINESS.phone}, or email ${BUSINESS.email}. Or I can take your info and have them reach out.`,
    chips: ['Request a callback'],
  },
]

/**
 * Returns null for `msg` when nothing matched and the visitor has already been
 * told the assistant is limited. Saying it again on every unmatched line reads
 * as a broken loop — and worse now that the thread is live: a staff member may
 * already be typing, and the bot would be talking over them.
 */
function answerFor(
  input: string,
  alreadyApologised: boolean,
): { msg: ChatMsg | null; service?: string; fallback?: boolean } {
  for (const rule of RULES) {
    if (rule.test.test(input)) {
      return { msg: { from: 'assistant', text: rule.reply, chips: rule.chips }, service: rule.service }
    }
  }
  const faq = FAQS.find((f) =>
    f.question
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 4)
      .some((w) => input.toLowerCase().includes(w)),
  )
  if (faq) {
    return { msg: { from: 'assistant', text: faq.answer, chips: ['Request service', 'Something else'] } }
  }
  if (alreadyApologised) return { msg: null, fallback: true }
  return {
    fallback: true,
    msg: {
      from: 'assistant',
      text: 'I want to make sure you get the right help — I’m a simple guide, so I may have missed that. Anything you type here goes to the team and they can reply in this chat. Meanwhile, try one of these:',
      chips: ['AC isn’t cooling', 'Plumbing leak', 'Water heater trouble', 'Request a callback'],
    },
  }
}

export function AssistantWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMsg[]>([GREETING])
  const [input, setInput] = useState('')
  const [capture, setCapture] = useState<CaptureStep>(null)
  const [leadDraft, setLeadDraft] = useState({ service: 'General Inquiry', name: '', phone: '', email: '', time: '' })
  /**
   * Held in state, not read from storage on the fly: the thread is created on
   * the visitor's FIRST message, so a component that only checked at open time
   * would find nothing and never start polling for the rest of the session.
   * Setting it here re-runs the sync effect the moment a thread exists.
   */
  const [token, setToken] = useState<string | null>(() => currentToken())
  const hydrated = useRef(false)
  const serverSeen = useRef(0)
  /** The "I'm a simple guide" note is worth saying once per chat, never twice. */
  const apologised = useRef(false)
  const logRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const launcherRef = useRef<HTMLButtonElement>(null)
  const restoreFocus = useRef(false)

  const close = () => {
    restoreFocus.current = true
    setOpen(false)
  }

  useEffect(() => {
    const onOpen = () => setOpen(true)
    window.addEventListener('cc:open-assistant', onOpen)
    return () => window.removeEventListener('cc:open-assistant', onOpen)
  }, [])

  useEffect(() => {
    if (open) {
      inputRef.current?.focus()
      track('chat_opened', { where: 'widget' })
    } else if (restoreFocus.current) {
      restoreFocus.current = false
      launcherRef.current?.focus()
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        restoreFocus.current = true
        setOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  /**
   * Keep the panel in step with the thread on the server.
   *
   * Two jobs. On opening with an existing thread it REPLAYS the history, so a
   * visitor who reloads the page still sees what was already said instead of an
   * empty panel. After that it polls for replies typed by staff.
   *
   * `serverSeen` counts how much of the thread has been accounted for. Only
   * messages beyond that mark are new, and of those only `business` ones need
   * adding — the visitor's own lines and the assistant's are already on screen,
   * having been rendered optimistically before being mirrored.
   *
   * Polling rather than realtime: a subscription would need `anon` to hold
   * SELECT on conversations, and the entire access model here is that the
   * thread token is the only key — which a websocket cannot carry to a row
   * policy. This runs only while the panel is open.
   */
  useEffect(() => {
    if (!open || !token) return
    let active = true

    const sync = async () => {
      const remote = await fetchMessages()
      if (!active || !remote.length) return

      setMessages((local) => {
        // First look at a thread this session: replay it in full.
        if (!hydrated.current) {
          hydrated.current = true
          serverSeen.current = remote.length
          return [GREETING, ...remote.map((m) => ({ from: uiSender(m.from), text: m.text }))]
        }
        const fresh = remote.slice(serverSeen.current)
        serverSeen.current = remote.length
        const replies = fresh.filter((m) => m.from === 'business')
        return replies.length ? [...local, ...replies.map((m) => ({ from: 'business' as const, text: m.text }))] : local
      })
    }

    void sync()
    const id = setInterval(sync, 3000)
    return () => {
      active = false
      clearInterval(id)
    }
  }, [open, token])

  const say = (msg: ChatMsg) => {
    setMessages((m) => [...m, msg])
    // Mirror the assistant's side too, so a staff member opening the thread
    // reads the actual exchange rather than a monologue of customer questions.
    // Staff replies arrive via polling and bypass say(), so they never loop.
    if (msg.from === 'assistant' && currentToken()) void sendMessage(msg.text, 'assistant')
  }

  const startCapture = (service: string) => {
    setLeadDraft((d) => ({ ...d, service }))
    setCapture('name')
    say({ from: 'assistant', text: `Great — I’ll take a ${service} request. What’s your name?` })
  }

  const finishCapture = async (draft: typeof leadDraft, finalCustomerText: string) => {
    const lead = createLead({
      name: draft.name,
      email: draft.email,
      phone: draft.phone,
      service: draft.service,
      preferredTime: draft.time,
      description: 'Captured by the website comfort assistant.',
      source: 'chat_assistant',
    })
    // `messages` from this render doesn't yet include the just-typed final
    // answer, so append it explicitly before saving the transcript.
    const transcript: ConversationMessage[] = [
      ...messages,
      { from: 'customer', text: finalCustomerText } as ChatMsg,
      { from: 'assistant', text: 'Request submitted.' } as ChatMsg,
    ].map((m) => ({
      at: new Date().toISOString(),
      from: m.from === 'customer' ? 'customer' : 'assistant',
      text: m.text,
    }))
    setCapture(null)

    const result = await deliverLead(lead)
    // The thread already exists and already holds this exchange — it started
    // with the visitor's first message. All that's needed is to claim it for
    // the lead, so staff see the request and the conversation as one thing.
    // Order matters: the lead must exist before it can be referenced.
    if (result.status === 'delivered') {
      if (currentToken()) {
        await linkToLead(lead.id, `Comfort assistant — ${draft.service}`)
      } else {
        // Chat never reached the server (offline, or storage blocked), so no
        // thread exists to claim — save the transcript on its own instead.
        await attachConversation(lead, `Comfort assistant — ${draft.service}`, transcript)
      }
    }
    track('chat_lead_created', { service: draft.service, delivery: result.status })
    const firstName = draft.name.split(' ')[0]
    say({
      from: 'assistant',
      text:
        result.status === 'delivered'
          ? `All set, ${firstName}! Your ${draft.service} request is with the team and they’ll reach out to confirm. Anything else I can help with?`
          : `Thanks, ${firstName} — I couldn’t submit your ${draft.service} request just now, so it hasn’t reached the team. The fastest way to reach us is to call or text ${BUSINESS.phone}, or email ${BUSINESS.email}.`,
      chips: ['Ask another question'],
    })
  }

  const handleCapture = (text: string) => {
    const draft = { ...leadDraft }
    if (capture === 'name') {
      draft.name = text
      setLeadDraft(draft)
      setCapture('phone')
      say({ from: 'assistant', text: `Thanks, ${text.split(' ')[0]}. Best phone number to reach you?` })
    } else if (capture === 'phone') {
      if (!/^[\d\s()+.-]{7,}$/.test(text)) {
        say({ from: 'assistant', text: 'That doesn’t look like a phone number — mind trying again? (e.g. (919) 555-0123)' })
        return
      }
      draft.phone = text
      setLeadDraft(draft)
      setCapture('email')
      say({ from: 'assistant', text: 'Got it. And your email address?' })
    } else if (capture === 'email') {
      const errs = validateContact({ name: draft.name, phone: draft.phone, email: text })
      if (errs.email) {
        say({ from: 'assistant', text: 'Hmm, that email doesn’t look right — could you re-type it?' })
        return
      }
      draft.email = text
      setLeadDraft(draft)
      setCapture('time')
      say({ from: 'assistant', text: 'Last one: when’s generally best for a visit or call? (e.g. “weekday mornings”, “Saturday”, “ASAP”)' })
    } else if (capture === 'time') {
      draft.time = text
      setLeadDraft(draft)
      finishCapture(draft, text)
    }
  }

  const send = (raw?: string) => {
    const text = (raw ?? input).trim()
    if (!text) return
    setInput('')
    say({ from: 'customer', text })

    // Mirror to the thread so staff see the question as it is asked, and can
    // step in. The first message opens the thread. Fire-and-forget on purpose:
    // the assistant must answer instantly whether or not the network agrees,
    // and every call in visitorChat swallows its own failures.
    void (async () => {
      const { token: t, created } = await ensureThread(text)
      if (!t) return
      if (created) {
        // Everything on screen so far is already accounted for: the greeting is
        // local-only and the opening message was stored by start_visitor_chat.
        hydrated.current = true
        serverSeen.current = 1
        setToken(t) // starts the sync loop
      } else {
        // Starting a thread already records the opening message; appending it
        // again would show the visitor's first line twice.
        await sendMessage(text, 'customer')
      }
    })()

    if (capture) {
      handleCapture(text)
      return
    }
    if (/^request\b/i.test(text)) {
      const serviceGuess = /hvac|heating/i.test(text)
        ? 'HVAC Repair'
        : /plumbing/i.test(text)
          ? 'Plumbing Repair'
          : /water heater/i.test(text)
            ? 'Water Heater Repair'
            : /water assessment|filtration/i.test(text)
              ? 'Water Filtration'
              : /crawl/i.test(text)
                ? 'Crawl Space Services'
                : /backflow/i.test(text)
                  ? 'Backflow Services'
                  : /maintenance/i.test(text)
                    ? 'HVAC Maintenance'
                    : leadDraft.service
      startCapture(serviceGuess)
      return
    }
    if (/^call \(919\)/i.test(text)) {
      window.location.href = BUSINESS.phoneHref
      return
    }
    const { msg, service, fallback } = answerFor(text, apologised.current)
    if (service) setLeadDraft((d) => ({ ...d, service }))
    if (fallback) apologised.current = true
    // Nothing matched and the visitor has already heard the limitation, so the
    // assistant stays quiet rather than repeating itself. The message still
    // reaches staff, who can answer it properly in this same chat.
    if (!msg) return
    setTimeout(() => say(msg), 350)
  }

  return (
    <>
      {/* Launcher (desktop; the mobile CTA bar's Chat button opens the panel on small screens) */}
      {!open && (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setOpen(true)}
          className="fixed right-4 bottom-20 z-40 hidden items-center gap-2.5 rounded-full bg-brand-700 py-3 pr-5 pl-4 font-display text-sm font-bold text-white shadow-lift transition-all hover:-translate-y-0.5 hover:bg-brand-800 sm:right-6 lg:bottom-6 lg:flex"
          aria-label="Open the Comfort Assistant chat"
        >
          <Sparkles className="size-4.5 text-sky-300" aria-hidden="true" />
          Comfort Assistant
        </button>
      )}

      {/* Panel */}
      {open && (
        <div
          role="dialog"
          aria-label="Comfort Assistant chat"
          className="fixed inset-x-3 bottom-20 z-50 flex max-h-[70vh] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lift animate-fade-up sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[24rem] lg:bottom-6"
        >
          <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-brand-700 to-brand-900 px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-full bg-white/10">
                <MessageCircle className="size-4.5 text-sky-300" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-sm font-bold">Home Comfort Assistant</p>
                <p className="text-[11px] text-brand-100/80">Automated guide — not a professional inspection</p>
              </div>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close chat"
              className="rounded-full p-1.5 transition-colors hover:bg-white/10"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>

          <div ref={logRef} className="flex-1 space-y-3 overflow-y-auto bg-slate-50 px-4 py-4" role="log" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={m.from === 'customer' ? 'flex justify-end' : 'flex justify-start'}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
                    m.from === 'customer'
                      ? 'rounded-br-md bg-brand-600 text-white'
                      : m.from === 'business'
                        ? 'rounded-bl-md border border-brand-200 bg-brand-50 text-slate-800'
                        : 'rounded-bl-md bg-white text-slate-700'
                  }`}
                >
                  {/* A real person answering must never be mistaken for the bot,
                      whose own header says it can't diagnose anything. */}
                  {m.from === 'business' && (
                    <span className="mb-1 flex items-center gap-1.5 text-xs font-bold text-brand-700">
                      <UserRound className="size-3.5" aria-hidden="true" />
                      {BUSINESS.shortName} team
                    </span>
                  )}
                  {m.text}
                  {m.chips && (
                    <span className="mt-2.5 flex flex-wrap gap-1.5">
                      {m.chips.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => send(chip)}
                          className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 transition-colors hover:bg-brand-100"
                        >
                          {chip}
                        </button>
                      ))}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form
            className="flex items-center gap-2 border-t border-slate-200 bg-white px-3 py-3"
            onSubmit={(e) => {
              e.preventDefault()
              send()
            }}
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={capture ? 'Type your answer…' : 'Type a question…'}
              aria-label="Message the assistant"
              className="min-w-0 flex-1 rounded-full border border-slate-300 px-4 py-2.5 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-flame-500 text-white transition-colors hover:bg-flame-600 disabled:opacity-40"
              disabled={!input.trim()}
            >
              <Send className="size-4.5" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}
    </>
  )
}
