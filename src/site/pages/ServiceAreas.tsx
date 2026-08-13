import { Link } from 'react-router-dom'
import { ArrowRight, MapPin } from 'lucide-react'
import { usePageMeta } from '@/lib/seo'
import { CITIES } from '@/lib/content/cities'
import { EXTENDED_AREAS } from '@/lib/constants'
import { CITY_IMAGES, PAGE_IMAGES } from '@/lib/images'
import { PageHero } from '../components/PageHero'
import { ServiceAreasSection } from '../components/ServiceAreasSection'
import { ContactPanel } from '../components/ContactPanel'
import { SectionHeading } from '../components/SectionHeading'
import { Reveal } from '../components/Reveal'

export default function ServiceAreas() {
  usePageMeta({
    title: 'Service Areas — Triangle, NC | Clear Comfort Plumbing, Heating & Cooling',
    description:
      'Clear Comfort serves Holly Springs, Apex, Fuquay-Varina, Cary, Morrisville, Raleigh, Durham and surrounding Triangle-area communities in North Carolina.',
    path: '/service-areas',
  })

  return (
    <>
      <PageHero
        icon={MapPin}
        eyebrow="Where we work"
        title="Here to serve you across the Triangle"
        lead="Rely on our professionals for assistance throughout the Triangle area. We've served countless commercial and residential clients throughout the years — and we're always happy to meet a new one!"
        image={PAGE_IMAGES.home}
      />

      <section className="py-16 sm:py-20">
        <div className="container-site">
          <SectionHeading
            eyebrow="Primary service areas"
            title="Our home turf"
            lead="Dedicated local pages for the communities we serve most."
          />
          <ul className="mx-auto mt-12 grid max-w-5xl gap-5 md:grid-cols-3">
            {CITIES.map((city, i) => {
              const photo = CITY_IMAGES[city.slug]
              return (
                <Reveal as="li" key={city.slug} delay={i * 90}>
                  <Link
                    to={`/${city.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card transition-all hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift"
                  >
                    <div className="zoom-frame relative aspect-[4/3] w-full">
                      {photo ? (
                        <img
                          src={photo.src}
                          alt={photo.alt}
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 size-full object-cover"
                        />
                      ) : (
                        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-brand-700 to-brand-950" />
                      )}
                      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-brand-950/80 via-brand-950/25 to-transparent" />
                      <span className="absolute top-4 left-4 flex size-10 items-center justify-center rounded-xl border border-white/25 bg-white/15 text-white backdrop-blur-sm transition-colors group-hover:bg-flame-500 group-hover:border-flame-500">
                        <MapPin className="size-5" aria-hidden="true" />
                      </span>
                      <h3 className="absolute right-5 bottom-4 left-5 font-display text-lg font-extrabold text-white drop-shadow-sm">
                        {city.name}
                      </h3>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <p className="flex-1 text-sm leading-relaxed text-slate-500">{city.intro[0]?.slice(0, 120)}…</p>
                      <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand-600 group-hover:text-flame-600">
                        Local services <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              )
            })}
          </ul>
          <Reveal className="mx-auto mt-10 max-w-2xl text-center text-sm text-slate-500">
            Also proudly serving {EXTENDED_AREAS.join(', ')} and the surrounding Triangle communities.
          </Reveal>
        </div>
      </section>

      <ServiceAreasSection />
      <ContactPanel title="Not sure if we cover your area?" />
    </>
  )
}
