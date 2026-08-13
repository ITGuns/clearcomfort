import type { ReactNode } from 'react'
import { Reveal } from './Reveal'

interface SectionHeadingProps {
  eyebrow?: string
  title: string
  lead?: ReactNode
  align?: 'center' | 'left'
  tone?: 'dark' | 'light'
  /** Rendered on the h2 so a parent section's aria-labelledby can reference it. */
  id?: string
}

export function SectionHeading({ eyebrow, title, lead, align = 'center', tone = 'dark', id }: SectionHeadingProps) {
  return (
    <Reveal className={`max-w-3xl ${align === 'center' ? 'mx-auto text-center' : ''}`}>
      {eyebrow && <p className={`text-eyebrow mb-3 ${tone === 'light' ? 'text-sky-300' : 'text-sky-600'}`}>{eyebrow}</p>}
      <h2 id={id} className={`text-3xl font-extrabold tracking-tight sm:text-4xl ${tone === 'light' ? 'text-white' : 'text-brand-900'}`}>
        {title}
      </h2>
      {lead && <p className={`mt-4 text-base leading-relaxed sm:text-lg ${tone === 'light' ? 'text-brand-100/85' : 'text-slate-600'}`}>{lead}</p>}
    </Reveal>
  )
}
