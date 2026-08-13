import { Link } from 'react-router-dom'
import { ArrowRight, MapPin } from 'lucide-react'
import { CITIES } from '@/lib/content/cities'
import { SERVICES } from '@/lib/content/services'
import { SERVICE_ICONS } from '@/lib/icons'
import { usePageMeta } from '@/lib/seo'
import { CITY_IMAGES, SERVICE_IMAGES } from '@/lib/images'
import { PageHero } from '../components/PageHero'
import { ContentBlocks } from '../components/ContentBlocks'
import { ContactPanel } from '../components/ContactPanel'
import { TestimonialsSection } from '../components/TestimonialsSection'
import { SectionHeading } from '../components/SectionHeading'
import { Reveal } from '../components/Reveal'
import { ImageReveal, Parallax } from '../components/motion'

export default function CityPage({ slug }: { slug: string }) {
  const city = CITIES.find((c) => c.slug === slug)!
  const photo = CITY_IMAGES[slug]
  const detail = SERVICE_IMAGES['hvac-repair'].detail

  usePageMeta({
    title: city.metaTitle,
    description: city.metaDescription,
    path: `/${city.slug}`,
  })

  return (
    <>
      <PageHero
        icon={MapPin}
        eyebrow={`Serving ${city.name}`}
        title={city.heroTitle}
        lead={city.intro[0]}
        image={photo}
        crumbs={[
          { label: 'Home', to: '/' },
          { label: 'Service areas', to: '/service-areas' },
          { label: city.name, to: `/${city.slug}` },
        ]}
      />

      <section className="py-16 sm:py-20">
        <div className="container-site">
          <div className="grid items-start gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
            <Reveal>
              <p className="text-eyebrow mb-3 text-sky-600">In the neighborhood</p>
              {city.intro.slice(1).map((p, i) => (
                <p key={i} className="mb-4 leading-relaxed text-slate-600">
                  {p}
                </p>
              ))}
            </Reveal>

            {photo && (
              <div className="relative lg:pt-2">
                <Parallax speed={0.08}>
                  <ImageReveal src={photo.src} alt={photo.alt} className="aspect-[4/3] w-full rounded-3xl shadow-lift" />
                </Parallax>
                <ImageReveal
                  src={detail.src}
                  alt={detail.alt}
                  delay={180}
                  className="absolute -bottom-8 -left-3 hidden aspect-square w-36 rounded-2xl border-4 border-white shadow-lift sm:block lg:w-44"
                />
                <span className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-bold text-brand-800 shadow-sm backdrop-blur-sm">
                  <MapPin className="size-3.5 text-flame-500" aria-hidden="true" />
                  {city.name}
                </span>
              </div>
            )}
          </div>

          <div className="mx-auto mt-16 max-w-3xl sm:mt-20">
            <ContentBlocks sections={city.sections} />
          </div>
        </div>
      </section>

      <section className="bg-slate-50/70 py-16 sm:py-20" aria-labelledby="city-services-heading">
        <div className="container-site">
          <SectionHeading id="city-services-heading" eyebrow="What we offer" title={`Services available in ${city.name}`} />
          <ul className="mx-auto mt-12 grid max-w-5xl gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((s, i) => {
              const Icon = SERVICE_ICONS[s.slug]
              return (
                <Reveal as="li" key={s.slug} delay={Math.min(i * 60, 320)}>
                  <Link
                    to={`/${s.slug}`}
                    className="group flex h-full items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-card transition-all hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 transition-all duration-300 group-hover:scale-105 group-hover:bg-brand-600 group-hover:text-white">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="flex-1 font-display text-sm font-bold text-brand-900 group-hover:text-brand-700">{s.navLabel}</span>
                    <ArrowRight className="size-4 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-flame-500" aria-hidden="true" />
                  </Link>
                </Reveal>
              )
            })}
          </ul>
        </div>
      </section>

      <TestimonialsSection />
      <ContactPanel title={`Request service in ${city.name}`} />
    </>
  )
}
