import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { CITY_LINKS, EXTENDED_AREAS } from '@/lib/constants'
import { CITY_IMAGES } from '@/lib/images'
import { SectionHeading } from './SectionHeading'
import { Reveal } from './Reveal'
import { ImageReveal } from './motion'

/**
 * Real Google map of the service area.
 *
 * Uses Google's keyless embed endpoint, so it needs no API key and no billing
 * account. To switch to the official Maps Embed API later (custom styling,
 * drawn service-radius polygons), swap this for
 * `https://www.google.com/maps/embed/v1/view?key=…` and add the key as
 * VITE_GOOGLE_MAPS_KEY — everything else here stays the same.
 *
 * Centred on Holly Springs at a zoom that frames Durham through Fuquay-Varina,
 * so a visitor can see at a glance whether they are inside the area.
 */
const MAP_EMBED_SRC =
  'https://maps.google.com/maps?q=Holly+Springs%2C+NC+27540&t=&z=11&ie=UTF8&iwloc=A&output=embed'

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

          <Reveal delay={150} className="relative mx-auto w-full">
            <div className="overflow-hidden rounded-3xl border border-brand-700/80 bg-brand-950 shadow-lift">
              {/* Google's embed sizes its map canvas from the iframe's width/height
                  ATTRIBUTES, not from CSS — without them the map renders as a small
                  tile in the corner. The CSS below then stretches it responsively. */}
              <iframe
                src={MAP_EMBED_SRC}
                title="Map of the Triangle area served by Clear Comfort Plumbing, Heating & Cooling"
                width={800}
                height={600}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="block h-[22rem] w-full border-0 sm:h-[26rem] lg:h-[30rem]"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-800 bg-brand-900/80 px-5 py-3.5">
                <p className="inline-flex items-center gap-2 text-xs font-semibold text-brand-100/80">
                  <MapPin className="size-3.5 text-flame-400" aria-hidden="true" />
                  Based in Holly Springs · serving the Triangle
                </p>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Holly+Springs,+North+Carolina"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-sky-300 underline-offset-4 transition-colors hover:text-white hover:underline"
                >
                  Open in Google Maps →
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
