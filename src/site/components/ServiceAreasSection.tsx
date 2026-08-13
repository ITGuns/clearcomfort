import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { CITY_LINKS, EXTENDED_AREAS } from '@/lib/constants'
import { CITY_IMAGES } from '@/lib/images'
import { SectionHeading } from './SectionHeading'
import { Reveal } from './Reveal'
import { ImageReveal, Parallax } from './motion'

/**
 * Stylized service-radius visualization (not a literal map) — Holly Springs
 * home base with surrounding Triangle communities placed roughly by direction.
 */
const RING_CITIES: { name: string; slug?: string; x: number; y: number; primary?: boolean }[] = [
  { name: 'Holly Springs', slug: 'holly-springs-nc', x: 50, y: 58, primary: true },
  { name: 'Apex', slug: 'apex-nc', x: 40, y: 38, primary: true },
  { name: 'Fuquay-Varina', slug: 'fuquay-varina-nc', x: 57, y: 80, primary: true },
  { name: 'Cary', x: 55, y: 24 },
  { name: 'Morrisville', x: 40, y: 14 },
  { name: 'Raleigh', x: 76, y: 26 },
  { name: 'Durham', x: 22, y: 8 },
]

export function ServiceAreasSection() {
  return (
    <section className="overflow-hidden bg-brand-900 py-20 sm:py-24" aria-labelledby="areas-heading">
      <div className="container-site">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              id="areas-heading"
              align="left"
              tone="light"
              eyebrow="Proudly local"
              title="Serving the Triangle, from our home in Holly Springs"
              lead="We’re a family business rooted in Southern Wake County. Rely on our professionals for assistance throughout the Triangle area — we’ve served countless commercial and residential clients throughout the years, and we’re always happy to meet a new one."
            />
            <Reveal delay={100} className="mt-8">
              <p className="text-eyebrow mb-3 text-sky-300">Primary service areas</p>
              <div className="flex flex-wrap gap-2">
                {CITY_LINKS.map((c) => (
                  <Link
                    key={c.slug}
                    to={`/${c.slug}`}
                    className="group inline-flex items-center gap-1.5 rounded-full border border-brand-700 bg-brand-800/60 px-4 py-2 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-400 hover:bg-brand-800 hover:shadow-lift"
                  >
                    <MapPin className="size-3.5 text-sky-300 transition-colors duration-300 group-hover:text-flame-400" aria-hidden="true" />
                    {c.name}
                  </Link>
                ))}
              </div>
              <p className="text-eyebrow mt-6 mb-3 text-sky-300">Also serving</p>
              <div className="flex flex-wrap gap-2">
                {EXTENDED_AREAS.map((name) => (
                  <span key={name} className="rounded-full border border-brand-800 px-3.5 py-1.5 text-sm text-brand-100/80">
                    {name}
                  </span>
                ))}
                <span className="rounded-full border border-brand-800 px-3.5 py-1.5 text-sm text-brand-100/80">
                  + surrounding Triangle communities
                </span>
              </div>
            </Reveal>

            {/* Photo strip — the neighborhoods we work in every week */}
            <Reveal delay={220} className="mt-8">
              <p className="text-eyebrow mb-3 text-sky-300">Around town</p>
              <ul className="grid grid-cols-3 gap-3">
                {CITY_LINKS.map((c, i) => {
                  const photo = CITY_IMAGES[c.slug]
                  if (!photo) return null
                  return (
                    <li
                      key={c.slug}
                      className="group relative overflow-hidden rounded-2xl ring-1 ring-brand-700/80 transition-all duration-300 hover:ring-sky-400/70"
                    >
                      <ImageReveal
                        src={photo.src}
                        alt={photo.alt}
                        delay={i * 90}
                        className="aspect-[4/3] w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/30 to-transparent"
                      />
                      <span className="absolute inset-x-0 bottom-0 p-2.5 font-display text-[11px] leading-tight font-bold text-white sm:text-xs">
                        {c.name}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </Reveal>
          </div>

          <Reveal delay={150} className="relative mx-auto w-full max-w-md">
            <Parallax speed={0.1} className="relative aspect-square w-full">
              {/* concentric radius rings */}
              <div className="absolute inset-0 rounded-full border border-brand-700/60" />
              <div className="absolute inset-[15%] rounded-full border border-brand-700/80" />
              <div className="absolute inset-[30%] rounded-full border border-brand-600/80" />
              <div className="absolute inset-[43%] rounded-full bg-sky-400/10" />
              {/* slow rotating dashed rings */}
              <div
                aria-hidden="true"
                className="absolute inset-[6%] rounded-full border border-dashed border-sky-400/25 motion-safe:animate-spin"
                style={{ animationDuration: '80s' }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-[23%] rounded-full border border-dashed border-sky-300/15 motion-safe:animate-spin"
                style={{ animationDuration: '130s', animationDirection: 'reverse' }}
              />
              {/* soft glow */}
              <div className="absolute inset-[35%] rounded-full bg-sky-400/20 blur-2xl motion-safe:animate-float-slow" />
              {RING_CITIES.map((c) => (
                <div
                  key={c.name}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${c.x}%`, top: `${c.y}%` }}
                >
                  {c.primary ? (
                    <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-display text-xs font-bold whitespace-nowrap text-brand-900 shadow-lift">
                      <span className="relative flex size-2.5 items-center justify-center">
                        <span
                          aria-hidden="true"
                          className="absolute size-2.5 rounded-full bg-flame-400 motion-safe:animate-[pulse-ring_2.8s_cubic-bezier(0.4,0,0.6,1)_infinite]"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute size-2.5 rounded-full bg-flame-400/70 motion-safe:animate-[pulse-ring_2.8s_cubic-bezier(0.4,0,0.6,1)_infinite]"
                          style={{ animationDelay: '1.4s' }}
                        />
                        <span aria-hidden="true" className="relative size-2 rounded-full bg-flame-500" />
                      </span>
                      {c.name}
                    </span>
                  ) : (
                    <span className="rounded-full border border-brand-700 bg-brand-800/80 px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-brand-100/90">
                      {c.name}
                    </span>
                  )}
                </div>
              ))}
            </Parallax>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
