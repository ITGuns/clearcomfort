import { Link } from 'react-router-dom'
import { ArrowRight, Droplets, Fan, GlassWater, House, ShieldCheck } from 'lucide-react'
import { Reveal, TiltCard } from './motion'
import { SERVICE_IMAGES } from '@/lib/images'
import { track } from '@/lib/analytics'

const CARDS = [
  {
    slug: 'hvac',
    title: 'HVAC',
    description: 'Heating, cooling, repairs, maintenance and installations.',
    Icon: Fan,
    accent: 'text-flame-500 bg-flame-50 group-hover:bg-flame-500',
  },
  {
    slug: 'plumbing',
    title: 'Plumbing',
    description: 'Repairs, installations, fixtures, leaks, clogs and water heaters.',
    Icon: Droplets,
    accent: 'text-brand-600 bg-brand-50 group-hover:bg-brand-600',
  },
  {
    slug: 'water-filtration-services',
    title: 'Water Filtration',
    description: 'Clean, safe and great-tasting water solutions.',
    Icon: GlassWater,
    accent: 'text-sky-600 bg-sky-50 group-hover:bg-sky-500',
  },
  {
    slug: 'backflow-services',
    title: 'Backflow Services',
    description: 'Backflow prevention and annual system testing.',
    Icon: ShieldCheck,
    accent: 'text-brand-600 bg-brand-50 group-hover:bg-brand-600',
  },
  {
    slug: 'crawl-space-services',
    title: 'Crawl Space',
    description: 'Humidity, air quality, encapsulation and ductwork solutions.',
    Icon: House,
    accent: 'text-sky-600 bg-sky-50 group-hover:bg-sky-500',
  },
] as const

/** Quick service selector — photo cards, the first thing under the hero. */
export function ServiceSelector() {
  return (
    <section aria-label="Our services" className="container-site relative z-10 -mt-14 sm:-mt-18">
      <ul className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
        {CARDS.map((card, i) => {
          const photo = SERVICE_IMAGES[card.slug].banner
          return (
            <Reveal as="li" key={card.slug} delay={i * 70} direction="up" className="h-full">
              <TiltCard max={4} className="h-full">
                <Link
                  to={`/${card.slug}`}
                  onClick={() => track('service_selected', { service: card.title, where: 'selector' })}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift"
                >
                  <div className="zoom-frame relative aspect-[4/3] w-full bg-brand-100">
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      loading={i === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-brand-950/70 via-brand-950/15 to-transparent"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="flex flex-1 flex-col px-5 pb-5">
                    <span
                      className={`relative -mt-6 mb-3.5 flex size-12 items-center justify-center rounded-xl ring-4 ring-white transition-colors duration-300 group-hover:text-white ${card.accent}`}
                    >
                      <card.Icon className="size-6 transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
                    </span>
                    <h3 className="font-display text-base font-extrabold text-brand-900">{card.title}</h3>
                    <p className="mt-1.5 flex-1 text-[13px] leading-relaxed text-slate-500">{card.description}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-bold text-brand-600 transition-colors group-hover:text-flame-600">
                      Explore
                      <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </TiltCard>
            </Reveal>
          )
        })}
      </ul>
    </section>
  )
}
