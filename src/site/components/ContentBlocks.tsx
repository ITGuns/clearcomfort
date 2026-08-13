import { Check } from 'lucide-react'
import type { ContentSection } from '@/lib/types'
import { Reveal } from './Reveal'

/** Renders structured ContentSection[] (service pages, city pages, articles). */
export function ContentBlocks({ sections }: { sections: ContentSection[] }) {
  return (
    <div className="space-y-10">
      {sections.map((section, i) => (
        <Reveal key={i}>
          <section>
            {section.heading && (
              <h2 className="mb-4 text-2xl font-extrabold tracking-tight text-brand-900 sm:text-[1.7rem]">{section.heading}</h2>
            )}
            {section.paragraphs?.map((p, j) => (
              <p key={j} className="mb-4 leading-relaxed text-slate-600">
                {p}
              </p>
            ))}
            {section.bullets && (
              <ul className="mt-2 space-y-2.5">
                {section.bullets.map((b, j) => (
                  <li key={j} className="flex items-start gap-3 text-slate-600">
                    <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-600">
                      <Check className="size-3" aria-hidden="true" />
                    </span>
                    <span className="leading-relaxed">{b}</span>
                  </li>
                ))}
              </ul>
            )}
            {section.numbered && (
              <ol className="mt-4 space-y-4">
                {section.numbered.map((item, j) => (
                  <li key={j} className="flex gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-600 font-display text-sm font-bold text-white">
                      {j + 1}
                    </span>
                    <div>
                      <h3 className="font-display text-[15px] font-extrabold text-brand-900">{item.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-500">{item.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </Reveal>
      ))}
    </div>
  )
}
