import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Building2, CheckCircle2, House, Loader2, Phone, TriangleAlert } from 'lucide-react'
import { BUSINESS, SERVICE_OPTIONS } from '@/lib/constants'
import type { LeadSource, PropertyType } from '@/lib/types'
import type { DeliveryResult } from '@/lib/store/leads'
import { createLead, deliverLead, mailtoFallback, validateContact } from '@/lib/store/leads'
import { track } from '@/lib/analytics'
import { Button } from '@/components/ui/Button'
import { Input, Select, Textarea } from '@/components/ui/Field'

interface LeadFormProps {
  initialService?: string
  source?: LeadSource
  /** Compact variant for sidebars/CTA panels. */
  compact?: boolean
}

const STEPS = ['Service', 'Details', 'Contact', 'Schedule'] as const

const TIME_OPTIONS = [
  'Weekday mornings',
  'Weekday afternoons',
  'Weekday evenings',
  'Saturday',
  'As soon as possible',
  'Flexible — any time',
]

/**
 * Multi-step service request form.
 * Submissions are stored via createLead() — see lib/store/leads.ts for the
 * backend integration point. A honeypot field provides basic spam protection;
 * add server-side validation + rate limiting when a real endpoint is connected.
 */
export function LeadForm({ initialService = '', source = 'website_form', compact = false }: LeadFormProps) {
  const [step, setStep] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [delivery, setDelivery] = useState<DeliveryResult | null>(null)
  const [mailto, setMailto] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const startedRef = useRef(false)
  const liveRef = useRef<HTMLDivElement>(null)

  const [service, setService] = useState(initialService)
  const [description, setDescription] = useState('')
  const [propertyType, setPropertyType] = useState<PropertyType | null>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [preferredTime, setPreferredTime] = useState('')
  const [extra, setExtra] = useState('')
  const [honeypot, setHoneypot] = useState('')

  const markStarted = () => {
    if (!startedRef.current) {
      startedRef.current = true
      track('form_started', { source })
    }
  }

  const goTo = (next: number) => {
    setStep(next)
    setErrors({})
    liveRef.current?.focus()
  }

  const next = () => {
    // Counting a start only when the service radio is touched undercounted
    // badly: service pages and the homepage triage pre-select it, so those
    // visitors reached the end without ever "starting". Completions could then
    // outnumber starts and Analytics printed rates above 100%. Advancing a step
    // is the honest signal, and it guarantees started >= completed, since
    // submitting is only reachable through here.
    markStarted()
    if (step === 0) {
      if (!service) return setErrors({ service: 'Please choose a service so we can route your request.' })
    }
    if (step === 1) {
      if (!propertyType) return setErrors({ propertyType: 'Please tell us the property type.' })
    }
    if (step === 2) {
      const errs = validateContact({ name, phone, email })
      if (Object.keys(errs).length) return setErrors(errs)
    }
    track('form_step', { step: STEPS[step + 1] })
    goTo(step + 1)
  }

  const submit = async () => {
    if (honeypot) return // bot — silently drop
    setSubmitting(true)
    const lead = createLead({
      name,
      email,
      phone,
      service,
      propertyType,
      description: [description, extra].filter(Boolean).join('\n\n'),
      preferredTime,
      source,
    })
    // The local record is already saved; now try to actually deliver it.
    const result = await deliverLead(lead)
    setDelivery(result)
    setMailto(mailtoFallback(lead))
    track('form_completed', { service, delivery: result.status })
    setSubmitting(false)
    setDone(true)
  }

  if (done) {
    const delivered = delivery?.status === 'delivered'
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl bg-white p-8 text-center shadow-card" role="status">
        <span
          className={`flex size-16 items-center justify-center rounded-full animate-fade-up ${delivered ? 'bg-emerald-50' : 'bg-amber-50'}`}
        >
          {delivered ? (
            <CheckCircle2 className="size-9 text-emerald-600" aria-hidden="true" />
          ) : (
            <TriangleAlert className="size-9 text-amber-600" aria-hidden="true" />
          )}
        </span>

        {delivered ? (
          <>
            <h3 className="font-display text-xl font-extrabold text-brand-900">Request sent!</h3>
            <p className="max-w-sm text-sm leading-relaxed text-slate-600">
              Thanks, {name.split(' ')[0]} — we’ve received your <strong className="text-brand-800">{service}</strong>{' '}
              request and will be in touch shortly. Need us sooner?
            </p>
          </>
        ) : (
          <>
            <h3 className="font-display text-xl font-extrabold text-brand-900">Please call or text us</h3>
            <p className="max-w-sm text-sm leading-relaxed text-slate-600">
              Thanks, {name.split(' ')[0]}. We couldn’t submit your <strong className="text-brand-800">{service}</strong>{' '}
              request online just now, so it hasn’t reached our team — the fastest way to reach us is directly:
            </p>
          </>
        )}

        <Button href={BUSINESS.phoneHref} variant="secondary" onClick={() => track('phone_click', { where: 'form_success' })}>
          <Phone className="size-4" aria-hidden="true" /> Call or Text {BUSINESS.phone}
        </Button>

        {!delivered && (
          <a href={mailto} className="text-sm font-semibold text-brand-600 underline underline-offset-4 hover:text-flame-600">
            Or email us your details instead
          </a>
        )}
      </div>
    )
  }

  return (
    <form
      className={`rounded-2xl bg-white shadow-card ${compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'}`}
      onSubmit={(e) => {
        e.preventDefault()
        if (step < STEPS.length - 1) next()
        else submit()
      }}
      noValidate
    >
      {/* Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-xs font-bold">
          {STEPS.map((label, i) => (
            <span key={label} className={i <= step ? 'text-brand-700' : 'text-slate-400'} aria-current={i === step ? 'step' : undefined}>
              {label}
            </span>
          ))}
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1} aria-label={`Step ${step + 1} of ${STEPS.length}`}>
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-600 to-sky-500 transition-all duration-500"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      <div ref={liveRef} tabIndex={-1} className="outline-none">
        {step === 0 && (
          <fieldset>
            <legend className="mb-3 font-display text-lg font-bold text-brand-900">What service do you need?</legend>
            <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Service">
              {SERVICE_OPTIONS.map((opt) => (
                <label
                  key={opt}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-3 text-sm font-semibold transition-all has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-600 ${
                    service === opt
                      ? 'border-brand-600 bg-brand-50 text-brand-800 ring-1 ring-brand-600'
                      : 'border-slate-200 text-slate-600 hover:border-brand-300 hover:bg-brand-50/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="service"
                    value={opt}
                    checked={service === opt}
                    onChange={() => {
                      markStarted()
                      setService(opt)
                      setErrors({})
                    }}
                    className="sr-only"
                  />
                  <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${service === opt ? 'bg-flame-500' : 'bg-slate-300'}`} />
                  {opt}
                </label>
              ))}
            </div>
            {errors.service && (
              <p className="mt-2 text-xs font-medium text-flame-600" role="alert">
                {errors.service}
              </p>
            )}
          </fieldset>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <Textarea
              label="What’s happening?"
              hint="A sentence or two helps us arrive prepared — no need for technical detail."
              placeholder="e.g. AC runs but blows warm air; started two days ago…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <fieldset>
              <legend className="mb-2 block text-sm font-semibold text-slate-700">
                Property type<span aria-hidden="true" className="ml-0.5 text-flame-500">*</span>
              </legend>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { value: 'residential', label: 'Residential', Icon: House },
                    { value: 'commercial', label: 'Commercial', Icon: Building2 },
                  ] as const
                ).map(({ value, label, Icon }) => (
                  <label
                    key={value}
                    className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3.5 text-sm font-bold transition-all has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-600 ${
                      propertyType === value
                        ? 'border-brand-600 bg-brand-50 text-brand-800 ring-1 ring-brand-600'
                        : 'border-slate-200 text-slate-600 hover:border-brand-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="propertyType"
                      value={value}
                      checked={propertyType === value}
                      onChange={() => {
                        setPropertyType(value)
                        setErrors({})
                      }}
                      className="sr-only"
                    />
                    <Icon className="size-4.5" aria-hidden="true" />
                    {label}
                  </label>
                ))}
              </div>
              {errors.propertyType && (
                <p className="mt-2 text-xs font-medium text-flame-600" role="alert">
                  {errors.propertyType}
                </p>
              )}
            </fieldset>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <Input label="Your name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Phone number"
                type="tel"
                autoComplete="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                error={errors.phone}
              />
              <Input
                label="Email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={errors.email}
              />
            </div>
            {/* Honeypot — hidden from real users, catches naive bots */}
            <div className="hidden" aria-hidden="true">
              <label>
                Leave this field empty
                <input type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
              </label>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <Select
              label="Preferred appointment / contact time"
              options={TIME_OPTIONS}
              placeholder="Choose a time that suits you"
              value={preferredTime}
              onChange={(e) => setPreferredTime(e.target.value)}
              hint="We’ll confirm the exact time with you — this just tells us what works best."
            />
            <Textarea
              label="Anything else we should know? (optional)"
              placeholder="Gate codes, pets, system age, previous repairs…"
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
            />
          </div>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        {step > 0 ? (
          <Button variant="ghost" onClick={() => goTo(step - 1)} disabled={submitting}>
            <ArrowLeft className="size-4" aria-hidden="true" /> Back
          </Button>
        ) : (
          <span className="text-xs text-slate-500">Takes about 30 seconds</span>
        )}
        {step < STEPS.length - 1 ? (
          <Button type="submit">
            Continue <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        ) : (
          <Button type="submit" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Sending…
              </>
            ) : (
              'Request Service'
            )}
          </Button>
        )}
      </div>
    </form>
  )
}
