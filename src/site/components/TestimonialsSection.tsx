import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, Quote, Star } from 'lucide-react'
import { TESTIMONIALS } from '@/lib/content/testimonials'
import { BUSINESS } from '@/lib/constants'
import { PAGE_IMAGES } from '@/lib/images'
import { SectionHeading } from './SectionHeading'
import { Reveal, prefersReducedMotion } from './motion'
import { Button } from '@/components/ui/Button'
import { track } from '@/lib/analytics'

/**
 * A quotation mark, not a star rating.
 *
 * The source reviews carry no numeric rating, so rendering five stars beside
 * every quote would be inventing a score the customer never gave. If per-review
 * ratings are ever captured, add a `rating` field to the Testimonial type and
 * render it from that instead.
 */
function QuoteMark() {
  return (
    <span className="flex size-8 items-center justify-center rounded-full bg-brand-50 text-brand-500" aria-hidden="true">
      <Quote className="size-4" />
    </span>
  )
}

/** Circular initial badge standing in for a reviewer photo. */
function Initial({ author, size = 'md' }: { author: string; size?: 'sm' | 'md' }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 via-brand-500 to-sky-500 font-display font-bold text-white shadow-sm ring-2 ring-white ${
        size === 'sm' ? 'size-9 text-xs' : 'size-11 text-sm'
      }`}
    >
      {author.trim().charAt(0)}
    </span>
  )
}

export function TestimonialsSection({ full = false }: { full?: boolean }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(true)
  const timerRef = useRef<number | null>(null)
  const featured = TESTIMONIALS[index]

  useEffect(() => setReduced(prefersReducedMotion()), [])

  useEffect(() => {
    if (full || paused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    timerRef.current = window.setInterval(() => setIndex((i) => (i + 1) % TESTIMONIALS.length), 7000)
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
    }
  }, [full, paused])

  const jump = (i: number) => {
    setPaused(true)
    setIndex((i + TESTIMONIALS.length) % TESTIMONIALS.length)
  }

  return (
    <section className="py-20 sm:py-24" aria-labelledby="testimonials-heading">
      <div className="container-site">
        <SectionHeading
          id="testimonials-heading"
          eyebrow="Testimonials"
          title="What Our Customers Are Saying"
          lead="Real reviews from homeowners and businesses across the Triangle."
        />

        {/* Featured quote, floated on a washed-out photo panel */}
        <Reveal direction="scale" className="mx-auto mt-12 max-w-4xl">
          <div className="relative overflow-hidden rounded-[2rem] p-6 sm:p-8">
            <img
              src={PAGE_IMAGES.testimonials.src}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-white/88 backdrop-blur-[6px]" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-white via-white/75 to-sky-100/70" />

            <figure className="relative rounded-3xl border border-white/80 bg-white/95 p-8 shadow-lift sm:p-10">
              <Quote className="absolute -top-4 left-8 size-9 rounded-full bg-flame-500 p-2 text-white shadow-sm" aria-hidden="true" />
              <div className="mb-4 flex items-center justify-between">
                <QuoteMark />
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500">
                  via {featured.source}
                </span>
              </div>
              <div className="min-h-28" aria-live="polite">
                <blockquote
                  key={index}
                  className={`text-lg leading-relaxed text-slate-700 sm:text-xl ${reduced ? '' : 'animate-fade-up'}`}
                >
                  “{featured.quote}”
                </blockquote>
              </div>
              <figcaption className="mt-5 flex items-center gap-3">
                <Initial author={featured.author} />
                <span className="font-display font-bold text-brand-900">{featured.author}</span>
              </figcaption>
              <div className="mt-6 flex items-center justify-between">
                <div className="flex gap-1.5" role="group" aria-label="Choose testimonial">
                  {TESTIMONIALS.map((t, i) => (
                    <button
                      key={t.id}
                      type="button"
                      aria-current={i === index}
                      aria-label={`Testimonial from ${t.author}`}
                      onClick={() => jump(i)}
                      className={`h-2 rounded-full transition-[width,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        i === index ? 'w-7 bg-brand-600' : 'w-2 bg-slate-300 hover:bg-slate-400'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                  {!full && (
                    <button
                      type="button"
                      onClick={() => setPaused(!paused)}
                      aria-label={paused ? 'Resume automatic rotation' : 'Pause automatic rotation'}
                      aria-pressed={paused}
                      className="flex size-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700"
                    >
                      {paused ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => jump(index - 1)}
                    aria-label="Previous testimonial"
                    className="flex size-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700"
                  >
                    <ChevronLeft className="size-4.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => jump(index + 1)}
                    aria-label="Next testimonial"
                    className="flex size-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700"
                  >
                    <ChevronRight className="size-4.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </figure>
          </div>
        </Reveal>

        {/* Full grid on the reviews page */}
        {full && (
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <Reveal as="li" key={t.id} delay={i * 60}>
                <figure className="flex h-full flex-col rounded-2xl border border-slate-100 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-100 hover:shadow-lift">
                  <div className="mb-3 flex items-center justify-between">
                    <QuoteMark />
                    <span className="text-xs font-semibold text-slate-400">{t.source}</span>
                  </div>
                  <blockquote className="flex-1 text-sm leading-relaxed text-slate-600">“{t.quote}”</blockquote>
                  <figcaption className="mt-4 flex items-center gap-3 border-t border-slate-100 pt-4">
                    <Initial author={t.author} size="sm" />
                    <span className="font-display text-sm font-bold text-brand-900">{t.author}</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </ul>
        )}

        <Reveal delay={120} className="mt-10 flex flex-wrap items-center justify-center gap-3">
          {!full && (
            <Button to="/testimonials" variant="outline">
              More Testimonials
            </Button>
          )}
          <Button
            href={BUSINESS.googleReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
            onClick={() => track('review_cta_click', { where: 'testimonials' })}
          >
            <Star className="size-4 fill-gold text-gold" aria-hidden="true" />
            Review Us on Google
          </Button>
        </Reveal>
      </div>
    </section>
  )
}
