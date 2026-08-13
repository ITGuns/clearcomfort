import { Link } from 'react-router-dom'
import { Check, MapPin } from 'lucide-react'
import { getService } from '@/lib/content/services'
import { FAQS } from '@/lib/content/faqs'
import { CITY_LINKS } from '@/lib/constants'
import { SERVICE_ICONS } from '@/lib/icons'
import { SERVICE_IMAGES, PAGE_IMAGES } from '@/lib/images'
import { usePageMeta, serviceJsonLd, faqJsonLd } from '@/lib/seo'
import { track } from '@/lib/analytics'
import { PageHero } from '../components/PageHero'
import { ContentBlocks } from '../components/ContentBlocks'
import { FaqSection } from '../components/FaqSection'
import { ContactPanel } from '../components/ContactPanel'
import { CtaBanner } from '../components/CtaBanner'
import { Reveal, ImageReveal, Parallax } from '../components/motion'
import { SectionHeading } from '../components/SectionHeading'
import { Button } from '@/components/ui/Button'
import { useEffect, useMemo } from 'react'
import type { ServiceSlug } from '@/lib/types'

/** Maps service slugs to the matching option in the lead form's service list. */
const FORM_SERVICE: Record<ServiceSlug, string> = {
  hvac: 'HVAC Maintenance',
  'hvac-repair': 'HVAC Repair',
  plumbing: 'Plumbing Repair',
  'plumbing-repair': 'Plumbing Repair',
  'water-heater-repair': 'Water Heater Repair',
  'water-filtration-services': 'Water Filtration',
  'backflow-services': 'Backflow Services',
  'crawl-space-services': 'Crawl Space Services',
}

/** First sentence of a paragraph, without regex lookbehind. */
function firstSentence(text: string): string {
  const match = text.match(/^[^.!?]*[.!?]/)
  return match ? match[0] : text
}

export default function ServicePage({ slug }: { slug: string }) {
  const service = getService(slug)!
  const serviceFaqs = FAQS.filter((f) => service.faqIds.includes(f.id))

  const jsonLd = useMemo(
    () => [
      serviceJsonLd(service.name, service.metaDescription, `/${service.slug}`),
      ...(serviceFaqs.length ? [faqJsonLd(serviceFaqs)] : []),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [service.slug],
  )

  usePageMeta({
    title: service.metaTitle,
    description: service.metaDescription,
    path: `/${service.slug}`,
    jsonLd,
  })

  useEffect(() => {
    track('service_page_viewed', { service: service.name })
  }, [service.name])

  const Icon = SERVICE_ICONS[service.slug]
  const photos = SERVICE_IMAGES[service.slug]
  const bandImage = service.slug === 'crawl-space-services' ? PAGE_IMAGES.crawl2 : photos.detail
  /** Pull-quote drawn from this page's own intro copy (no invented claims). */
  const pullQuote = service.intro.map(firstSentence).find((s) => s.length <= 150) ?? service.shortDescription
  const processCols =
    service.process?.length === 4 ? 'lg:grid-cols-4' : service.process?.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'

  return (
    <>
      <PageHero
        icon={Icon}
        image={photos.banner}
        crumbs={[
          { label: 'Home', to: '/' },
          { label: service.name, to: `/${service.slug}` },
        ]}
        eyebrow={`${service.category} · Holly Springs, Apex, Fuquay-Varina & beyond`}
        title={service.heroTitle}
        lead={service.heroSubtitle}
      >
        <Button href="#request-service" onClick={() => track('booking_started', { service: service.name })}>
          {service.ctaLabel}
        </Button>
      </PageHero>

      {/* Intro + problems */}
      <section className="py-16 sm:py-20">
        <div className="container-site">
          {/* Copy on the left, stacked photo composition on the right */}
          <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <Reveal>
              <p className="text-eyebrow mb-3 text-sky-600">What we do</p>
              {service.intro.map((p, i) => (
                <p key={i} className="mb-4 text-[15px] leading-relaxed text-slate-600 sm:text-base">
                  {p}
                </p>
              ))}
            </Reveal>

            <Reveal direction="left" delay={80}>
              <div className="group relative transition-transform duration-500 hover:-translate-y-1">
                <div
                  aria-hidden="true"
                  className="absolute -top-4 -right-4 hidden h-full w-full rounded-3xl bg-gradient-to-br from-brand-100 via-sky-100 to-white sm:block"
                />
                <ImageReveal
                  src={photos.detail.src}
                  alt={photos.detail.alt}
                  className="relative aspect-[4/3] rounded-3xl shadow-lift ring-1 ring-brand-900/5"
                  delay={120}
                />
                <div className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/85 px-4 py-3 shadow-lift backdrop-blur-md transition-shadow duration-500 sm:-left-6">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-600/10 text-brand-700">
                    <Icon className="size-5.5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-sm font-extrabold text-brand-900">{service.name}</p>
                    <p className="text-xs font-semibold text-slate-500">Serving the Triangle</p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="mt-16 grid gap-12 lg:mt-20 lg:grid-cols-[1.25fr_0.75fr]">
            <div>
              <ContentBlocks sections={service.sections} />
            </div>

            <aside className="space-y-6">
              {service.problems && (
                <Reveal delay={100}>
                  <div className="rounded-2xl border border-brand-100 bg-gradient-to-b from-brand-50/80 to-white p-6 shadow-card">
                    <h2 className="font-display text-lg font-extrabold text-brand-900">{service.problems.title}</h2>
                    {service.problems.lead && <p className="mt-2 text-sm leading-relaxed text-slate-500">{service.problems.lead}</p>}
                    <ul className="mt-4 space-y-2.5">
                      {service.problems.items.map((item, i) => (
                        <Reveal as="li" key={item} delay={140 + i * 70}>
                          <div className="group flex items-start gap-2.5 text-sm text-slate-600 transition-transform duration-300 hover:translate-x-1">
                            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white text-flame-500 shadow-sm transition-colors duration-300 group-hover:bg-flame-500 group-hover:text-white">
                              <Check className="size-3" aria-hidden="true" />
                            </span>
                            {item}
                          </div>
                        </Reveal>
                      ))}
                    </ul>
                    <Button to="/contact-us" className="mt-6 w-full" onClick={() => track('booking_started', { service: service.name, where: 'sidebar' })}>
                      {service.ctaLabel}
                    </Button>
                  </div>
                </Reveal>
              )}
              <Reveal delay={160}>
                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-card">
                  <p className="text-eyebrow mb-3 text-[11px] text-sky-600">Service areas</p>
                  <ul className="space-y-1">
                    {CITY_LINKS.map((c) => (
                      <li key={c.slug}>
                        <Link
                          to={`/${c.slug}`}
                          className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold text-slate-600 transition-all duration-200 hover:translate-x-1 hover:bg-brand-50 hover:text-brand-700"
                        >
                          <MapPin className="size-3.5 text-sky-500" aria-hidden="true" />
                          {c.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-400">
                    …plus Cary, Morrisville, Raleigh, Durham and surrounding Triangle communities.
                  </p>
                </div>
              </Reveal>
            </aside>
          </div>
        </div>
      </section>

      {/* Process */}
      {service.process && (
        <section className="bg-slate-50/70 py-16 sm:py-20" aria-labelledby="process-heading">
          <div className="container-site">
            <SectionHeading id="process-heading" eyebrow="How it works" title="What to expect" />
            <ol className={`mx-auto mt-12 grid max-w-5xl gap-8 lg:gap-6 ${processCols}`}>
              {service.process.map((step, i) => (
                <Reveal as="li" key={step.title} delay={i * 90} className="relative">
                  {i < service.process!.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute top-12 left-[1.375rem] h-[calc(100%-1rem)] w-px bg-gradient-to-b from-flame-400 via-brand-300 to-brand-200/40 lg:top-[1.375rem] lg:left-12 lg:h-px lg:w-[calc(100%-1.5rem)] lg:bg-gradient-to-r"
                    />
                  )}
                  <div className="group flex gap-5 lg:block">
                    <span className="relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full bg-flame-500 font-display text-sm font-bold text-white shadow-sm ring-4 ring-white transition-transform duration-300 group-hover:scale-110">
                      {i + 1}
                    </span>
                    <div className="flex-1 rounded-2xl border border-slate-100 bg-white p-5 shadow-card transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lift lg:mt-5">
                      <h3 className="font-display text-[15px] font-extrabold text-brand-900">{step.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-500">{step.description}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Photo band — pull-quote taken from this page's intro copy */}
      <section className="relative isolate overflow-hidden bg-brand-950">
        <Parallax speed={0.12} className="pointer-events-none absolute inset-x-0 -top-20 -bottom-20">
          <img src={bandImage.src} alt={bandImage.alt} loading="lazy" decoding="async" className="h-full w-full object-cover" />
        </Parallax>
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-brand-950/94 via-brand-950/84 to-brand-900/60" />
        <div className="container-site relative py-14 sm:py-16">
          <Reveal className="max-w-3xl border-l-4 border-flame-500 pl-5 sm:pl-6">
            <p className="text-eyebrow mb-3 text-sky-300">Why it matters</p>
            <p className="font-display text-xl leading-snug font-extrabold text-white sm:text-2xl">{pullQuote}</p>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      {serviceFaqs.length > 0 && (
        <section className="py-16 sm:py-20" aria-labelledby="service-faq-heading">
          <div className="container-site">
            <SectionHeading id="service-faq-heading" eyebrow="Questions" title={`${service.name} FAQs`} />
            <div className="mt-10">
              <FaqSection ids={service.faqIds} />
            </div>
          </div>
        </section>
      )}

      <div id="request-service">
        <ContactPanel initialService={FORM_SERVICE[service.slug]} title={`Request ${service.name.toLowerCase()} today`} />
      </div>

      <CtaBanner title="Prefer to talk it through?" lead="Call or text and tell us what’s going on — we’ll point you in the right direction and set you up with an appointment and cost estimate." ctaLabel={service.ctaLabel} />
    </>
  )
}
