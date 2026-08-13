import { Mail, MapPin, Phone } from 'lucide-react'
import { BUSINESS, PRIMARY_AREAS } from '@/lib/constants'
import type { LeadSource } from '@/lib/types'
import { LeadForm } from './LeadForm'
import { Reveal } from './Reveal'
import { track } from '@/lib/analytics'

interface ContactPanelProps {
  initialService?: string
  source?: LeadSource
  title?: string
}

/** Two-column contact block used across service, city and contact pages. */
export function ContactPanel({ initialService, source = 'website_form', title = 'Let’s get your comfort back' }: ContactPanelProps) {
  return (
    <section className="bg-gradient-to-b from-brand-50/60 to-white py-20" aria-labelledby="contact-panel-heading">
      <div className="container-site">
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[1fr_1.2fr]">
          <Reveal>
            <p className="text-eyebrow mb-3 text-sky-600">Contact us</p>
            <h2 id="contact-panel-heading" className="text-3xl font-extrabold tracking-tight text-brand-900">
              {title}
            </h2>
            <p className="mt-4 leading-relaxed text-slate-600">
              Schedule your next plumbing or HVAC service! When it comes to protecting your home or business from the
              harsh extremes of the North Carolina climate, Clear Comfort Plumbing, Heating &amp; Cooling is the clear
              choice.
            </p>
            <ul className="mt-8 space-y-4">
              <li>
                <a
                  href={BUSINESS.phoneHref}
                  onClick={() => track('phone_click', { where: 'contact_panel' })}
                  className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-card transition-shadow hover:shadow-lift"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-flame-50 text-flame-600 transition-colors group-hover:bg-flame-500 group-hover:text-white">
                    <Phone className="size-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-xs font-bold tracking-wide text-slate-400 uppercase">Call or Text</span>
                    <span className="font-display font-bold text-brand-900">{BUSINESS.phone}</span>
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={BUSINESS.emailHref}
                  className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-card transition-shadow hover:shadow-lift"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                    <Mail className="size-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-xs font-bold tracking-wide text-slate-400 uppercase">Email</span>
                    <span className="font-display font-bold text-brand-900">{BUSINESS.email}</span>
                  </span>
                </a>
              </li>
              <li className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-card">
                <span className="flex size-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                  <MapPin className="size-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs font-bold tracking-wide text-slate-400 uppercase">Serving</span>
                  <span className="font-display text-sm font-bold text-brand-900">
                    {PRIMARY_AREAS.join(' · ')} &amp; the Triangle
                  </span>
                </span>
              </li>
            </ul>
          </Reveal>
          <Reveal delay={120}>
            <LeadForm initialService={initialService} source={source} />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
