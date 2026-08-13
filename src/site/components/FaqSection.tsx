import { useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ChevronDown, Search } from 'lucide-react'
import { FAQS, FAQ_CATEGORIES } from '@/lib/content/faqs'
import type { Faq, FaqCategory } from '@/lib/types'
import { Reveal } from './Reveal'
import { track } from '@/lib/analytics'

function FaqItem({ faq, defaultOpen }: { faq: Faq; defaultOpen?: boolean }) {
  return (
    <details
      id={faq.id}
      open={defaultOpen}
      className="group scroll-mt-32 rounded-xl border border-slate-200 bg-white open:border-brand-200 open:shadow-card"
      onToggle={(e) => {
        if ((e.target as HTMLDetailsElement).open) track('faq_opened', { id: faq.id })
      }}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-[15px] font-bold text-brand-900 select-none [&::-webkit-details-marker]:hidden">
        {faq.question}
        <ChevronDown className="size-5 shrink-0 text-slate-400 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="px-5 pb-5 text-sm leading-relaxed text-slate-600">{faq.answer}</div>
    </details>
  )
}

interface FaqSectionProps {
  /** Restrict to specific FAQ ids (service pages). Omit for the full searchable page. */
  ids?: string[]
  searchable?: boolean
}

export function FaqSection({ ids, searchable = false }: FaqSectionProps) {
  const { hash } = useLocation()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<FaqCategory | 'All'>('All')

  const faqs = useMemo(() => {
    let list = ids ? FAQS.filter((f) => ids.includes(f.id)) : FAQS
    if (category !== 'All') list = list.filter((f) => f.category === category)
    const q = query.trim().toLowerCase()
    if (q) list = list.filter((f) => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q))
    return list
  }, [ids, category, query])

  return (
    <div>
      {searchable && (
        <Reveal className="mb-8 space-y-4">
          <div className="relative mx-auto max-w-xl">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions — “water heater”, “clog”, “maintenance”…"
              aria-label="Search frequently asked questions"
              className="w-full rounded-full border border-slate-300 bg-white py-3 pr-4 pl-11 text-sm shadow-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Filter by category">
            {(['All', ...FAQ_CATEGORIES] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  category === c ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-brand-50 hover:text-brand-700'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </Reveal>
      )}

      <div className="mx-auto max-w-3xl space-y-3">
        {faqs.map((f, i) => (
          <Reveal key={f.id} delay={Math.min(i * 40, 200)}>
            <FaqItem faq={f} defaultOpen={hash === `#${f.id}`} />
          </Reveal>
        ))}
        {faqs.length === 0 && (
          <p className="rounded-xl border border-dashed border-slate-300 px-6 py-10 text-center text-sm text-slate-500">
            No questions match “{query}”. Try different words, or{' '}
            <a href="/contact-us" className="font-semibold text-brand-600 underline">
              ask us directly
            </a>
            .
          </p>
        )}
      </div>
    </div>
  )
}
