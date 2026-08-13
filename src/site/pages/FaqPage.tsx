import { useMemo } from 'react'
import { CircleHelp, MessageSquare, Phone } from 'lucide-react'
import { usePageMeta, faqJsonLd } from '@/lib/seo'
import { FAQS } from '@/lib/content/faqs'
import { BUSINESS } from '@/lib/constants'
import { PAGE_IMAGES, SERVICE_IMAGES } from '@/lib/images'
import { PageHero } from '../components/PageHero'
import { FaqSection } from '../components/FaqSection'
import { ContactPanel } from '../components/ContactPanel'
import { Button } from '@/components/ui/Button'
import { Reveal } from '../components/Reveal'
import { track } from '@/lib/analytics'

const ASIDE_IMAGE = SERVICE_IMAGES['hvac-repair'].detail

export default function FaqPage() {
  const jsonLd = useMemo(() => [faqJsonLd(FAQS)], [])

  usePageMeta({
    title: 'HVAC & Plumbing FAQ | Clear Comfort Plumbing, Heating & Cooling',
    description:
      'Answers to frequently asked HVAC, plumbing, water heater, water filtration and crawl space questions from the Clear Comfort team.',
    path: '/faq',
    jsonLd,
  })

  return (
    <>
      <PageHero
        icon={CircleHelp}
        eyebrow="Help center"
        title="HVAC & Plumbing Repair — Frequently Asked Questions"
        lead="Search our most common questions, or filter by topic. Can’t find what you need? Ask us directly — we’re happy to help."
        image={PAGE_IMAGES.faq}
      />
      <section className="py-16 sm:py-20">
        <div className="container-site">
          <div className="grid gap-10 lg:grid-cols-[1fr_20rem] lg:items-start lg:gap-12">
            <div>
              <FaqSection searchable />
            </div>

            <Reveal className="lg:sticky lg:top-28">
              <aside
                aria-labelledby="faq-help-heading"
                className="group overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-card transition-shadow hover:shadow-lift"
              >
                <div className="zoom-frame relative aspect-[4/3] w-full">
                  <img
                    src={ASIDE_IMAGE.src}
                    alt={ASIDE_IMAGE.alt}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 size-full object-cover"
                  />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-brand-950/75 via-brand-950/20 to-transparent" />
                  <span className="absolute bottom-4 left-5 text-eyebrow text-[10px] text-white drop-shadow">Talk to a technician</span>
                </div>
                <div className="p-6">
                  <h2 id="faq-help-heading" className="font-display text-lg font-extrabold text-brand-900">
                    Still have questions?
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">
                    Ask us directly — we’re happy to help. Call or text and we’ll walk you through it in plain English.
                  </p>
                  <div className="mt-5 flex flex-col gap-2.5">
                    <Button
                      href={BUSINESS.phoneHref}
                      variant="primary"
                      onClick={() => track('phone_click', { where: 'faq_sidebar' })}
                    >
                      <Phone className="size-4.5" aria-hidden="true" />
                      Call {BUSINESS.phone}
                    </Button>
                    <Button to="/contact-us" variant="outline">
                      <MessageSquare className="size-4.5" aria-hidden="true" />
                      Send a request
                    </Button>
                  </div>
                </div>
              </aside>
            </Reveal>
          </div>
        </div>
      </section>
      <ContactPanel title="Still have a question?" />
    </>
  )
}
