import { useMemo } from 'react'
import { Mail, MapPin, MessageSquare, Phone } from 'lucide-react'
import { usePageMeta, LOCAL_BUSINESS_JSONLD } from '@/lib/seo'
import { BUSINESS, PRIMARY_AREAS } from '@/lib/constants'
import { PAGE_IMAGES, SERVICE_IMAGES } from '@/lib/images'
import { PageHero } from '../components/PageHero'
import { ContactPanel } from '../components/ContactPanel'
import { FaqSection } from '../components/FaqSection'
import { SectionHeading } from '../components/SectionHeading'
import { Button } from '@/components/ui/Button'
import { Reveal } from '../components/Reveal'
import { ImageReveal, Parallax } from '../components/motion'
import { track } from '@/lib/analytics'

const PANEL_IMAGE = SERVICE_IMAGES['plumbing-repair'].detail

export default function Contact() {
  const jsonLd = useMemo(() => [LOCAL_BUSINESS_JSONLD], [])

  usePageMeta({
    title: 'Contact Us — Schedule Service | Clear Comfort Plumbing, Heating & Cooling',
    description:
      'Schedule plumbing or HVAC service in Holly Springs, Apex, Fuquay-Varina, NC and the Triangle. Call or text (919) 616-4625, or send a service request online.',
    path: '/contact-us',
    jsonLd,
  })

  return (
    <>
      <PageHero
        icon={Phone}
        eyebrow="Contact us"
        title="Contact us today to schedule service"
        lead="From routine maintenance to repairs, our contractors have the experience and knowledge to get the job done right. Send a request online, or call or text — whichever is easier."
        image={PAGE_IMAGES.contact}
      >
        <Button href={BUSINESS.phoneHref} variant="white" onClick={() => track('phone_click', { where: 'contact_hero' })}>
          <Phone className="size-4.5" aria-hidden="true" />
          Call or Text {BUSINESS.phone}
        </Button>
      </PageHero>

      <section className="py-16 sm:py-20" aria-labelledby="reach-us-heading">
        <div className="container-site">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            {/* Photo panel */}
            <div className="relative">
              <Parallax speed={0.08}>
                <ImageReveal
                  src={PANEL_IMAGE.src}
                  alt={PANEL_IMAGE.alt}
                  className="aspect-[4/3] w-full rounded-3xl shadow-lift"
                />
              </Parallax>
              <ImageReveal
                src={PAGE_IMAGES.contact.src}
                alt={PAGE_IMAGES.contact.alt}
                delay={180}
                className="absolute -right-2 -bottom-8 hidden aspect-square w-40 rounded-2xl border-4 border-white shadow-lift sm:block lg:w-48"
              />
            </div>

            {/* Contact rows */}
            <div>
              <Reveal>
                <p className="text-eyebrow mb-3 text-sky-600">Reach us</p>
                <h2 id="reach-us-heading" className="text-3xl font-extrabold tracking-tight text-brand-900">
                  Every way to get in touch
                </h2>
              </Reveal>
              <ul className="mt-8 space-y-3.5">
                <Reveal as="li" delay={60}>
                  <a
                    href={BUSINESS.phoneHref}
                    onClick={() => track('phone_click', { where: 'contact_details' })}
                    className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-flame-50 text-flame-600 transition-colors group-hover:bg-flame-500 group-hover:text-white">
                      <Phone className="size-5" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-xs font-bold tracking-wide text-slate-400 uppercase">Call</span>
                      <span className="font-display font-bold text-brand-900">{BUSINESS.phone}</span>
                    </span>
                  </a>
                </Reveal>
                <Reveal as="li" delay={120}>
                  <a
                    href={BUSINESS.smsHref}
                    onClick={() => track('sms_click', { where: 'contact_details' })}
                    className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 transition-colors group-hover:bg-sky-500 group-hover:text-white">
                      <MessageSquare className="size-5" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-xs font-bold tracking-wide text-slate-400 uppercase">Text</span>
                      <span className="font-display font-bold text-brand-900">{BUSINESS.phone}</span>
                    </span>
                  </a>
                </Reveal>
                <Reveal as="li" delay={180}>
                  <a
                    href={BUSINESS.emailHref}
                    className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                      <Mail className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-bold tracking-wide text-slate-400 uppercase">Email</span>
                      <span className="font-display font-bold break-all text-brand-900">{BUSINESS.email}</span>
                    </span>
                  </a>
                </Reveal>
                <Reveal as="li" delay={240}>
                  <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-card">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                      <MapPin className="size-5" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-xs font-bold tracking-wide text-slate-400 uppercase">Mail &amp; service area</span>
                      <span className="font-display text-sm font-bold text-brand-900">{BUSINESS.mailingAddress}</span>
                      <span className="mt-0.5 block text-sm text-slate-500">
                        {PRIMARY_AREAS.join(' · ')} &amp; the Triangle
                      </span>
                    </span>
                  </div>
                </Reveal>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <ContactPanel />

      <section className="pb-20">
        <div className="container-site">
          <SectionHeading
            eyebrow="Before you call"
            title="Quick answers"
            lead="A few of the questions we hear most often."
          />
          <div className="mt-10">
            <FaqSection ids={['areas-served', 'hvac-not-turning-on', 'plumbing-repair-signs', 'hvac-maintenance-schedule']} />
          </div>
        </div>
      </section>
    </>
  )
}
