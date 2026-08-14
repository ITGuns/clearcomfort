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
// A place query is what makes Google draw its real dashed boundary around the
// town — the actual municipal outline, not an approximation. (A lat/lng query
// gives a marker instead, but no boundary; the embed will not do both.)
// Querying the TOWN (not the ZIP) does two things at once: Google draws its
// dashed municipal outline, and it centres the map on the town itself. That
// second part is what makes the overlaid marker below accurate — it sits at the
// map's centre, so Google's own centring is what puts it on Holly Springs.
const MAP_EMBED_SRC =
  'https://maps.google.com/maps?q=Holly+Springs%2C+North+Carolina&t=&z=12&ie=UTF8&iwloc=&output=embed'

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
              {/*
                Google's keyless embed renders EITHER a red marker (coordinate
                query) OR a dashed area boundary (place/ZIP query) — never both,
                and the ZIP variant also shows an unhelpful "No reviews" card.
                So the marker comes from Google and the dashed service ring is
                drawn here on top.

                The map is deliberately not draggable: a CSS ring can't follow a
                panned map, so freezing it keeps the drawing honest. The overlay
                link below opens the fully interactive map on Google instead.

                Note also the width/height ATTRIBUTES — Google sizes its canvas
                from those, not from CSS, and renders a corner tile without them.
              */}
              <div className="relative">
                <iframe
                  src={MAP_EMBED_SRC}
                  title="Map showing Clear Comfort Plumbing, Heating & Cooling in Holly Springs, North Carolina"
                  width={800}
                  height={600}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="pointer-events-none block h-[22rem] w-full border-0 sm:h-[26rem] lg:h-[30rem]"
                />

                {/* Google's place card for the ZIP reads "No reviews", which a
                    visitor would misread as a verdict on the business. Covered with
                    our own label. Deliberately top-left only — Google's logo and
                    map attribution along the bottom stay visible, as required. */}
                <div className="pointer-events-none absolute top-0 left-0 w-[17rem] max-w-[70%] p-2.5">
                  <span className="flex min-h-[3.25rem] items-center gap-2 rounded-xl bg-brand-950/95 px-3.5 py-2.5 text-xs font-bold text-white shadow-lift">
                    <MapPin className="size-4 shrink-0 text-flame-400" aria-hidden="true" />
                    Holly Springs, NC — our home base
                  </span>
                </div>

                {/* Marker for the town the boundary encloses. Google supplies the
                    dashed outline but no pin for a place query, so the pin is drawn
                    here — safe because the map is frozen and cannot be panned. */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  {/* The icon's point is at its bottom edge, so shift up by half its
                      height (40px ÷ 2) to land the tip exactly on the map centre. */}
                  <span className="relative -translate-y-5">
                    <span className="absolute inset-x-0 bottom-0 mx-auto size-3 rounded-full bg-flame-500/30 blur-[3px] motion-safe:animate-ping" />
                    <MapPin className="relative size-10 fill-flame-500 text-white drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)]" />
                  </span>
                </div>

                {/* The frozen map still needs a way through to the real thing. */}
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Holly+Springs,+North+Carolina"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  <span className="sr-only">Open our service area in Google Maps</span>
                </a>
              </div>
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
