import { useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { HELP_TOPICS } from '@/lib/constants'
import { topicIcon } from '@/lib/icons'
import { track } from '@/lib/analytics'
import { SectionHeading } from './SectionHeading'
import { Reveal } from './Reveal'
import { LeadForm } from './LeadForm'

/** "What can we help you with?" — interactive triage that routes into the lead form. */
export function HelpFlow() {
  const [selected, setSelected] = useState<(typeof HELP_TOPICS)[number] | null>(null)
  const formRef = useRef<HTMLDivElement>(null)

  const choose = (topic: (typeof HELP_TOPICS)[number]) => {
    setSelected(topic)
    track('service_selected', { service: topic.service, where: 'help_flow' })
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }))
  }

  return (
    <section className="bg-gradient-to-b from-white to-brand-50/60 py-20 sm:py-24" aria-labelledby="help-flow-heading">
      <div className="container-site">
        <SectionHeading
          id="help-flow-heading"
          eyebrow="Fast, guided help"
          title="What can we help you with?"
          lead="Pick what’s happening and we’ll route your request to the right team — it takes about 30 seconds. We’ll confirm everything with you before any visit."
        />
        <div className="mx-auto mt-10 max-w-4xl">
          <ul className="flex flex-wrap justify-center gap-2.5" role="list">
            {HELP_TOPICS.map((topic, i) => {
              const Icon = topicIcon(topic.icon)
              const active = selected?.id === topic.id
              return (
                <Reveal as="li" key={topic.id} delay={i * 35}>
                  <button
                    type="button"
                    onClick={() => choose(topic)}
                    aria-pressed={active}
                    className={`flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                      active
                        ? 'border-brand-600 bg-brand-600 text-white shadow-glow'
                        : 'border-slate-200 bg-white text-slate-600 shadow-sm hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700'
                    }`}
                  >
                    <Icon className={`size-4 ${active ? 'text-sky-300' : 'text-brand-500'}`} aria-hidden="true" />
                    {topic.label}
                  </button>
                </Reveal>
              )
            })}
          </ul>

          <div ref={formRef} aria-live="polite">
            {selected && (
              <div className="mt-8 animate-fade-up">
                <div className="mx-auto max-w-2xl">
                  <p className="mb-4 text-center text-sm text-slate-600">
                    Recommended service:{' '}
                    <span className="inline-flex items-center gap-1 font-bold text-brand-700">
                      {selected.service} <ArrowRight className="size-3.5" aria-hidden="true" />
                    </span>{' '}
                    — tell us a little more and the team will take it from here.
                  </p>
                  <LeadForm key={selected.id} initialService={selected.service} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
