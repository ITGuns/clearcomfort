import { HandHeart, Quote } from 'lucide-react'
import { usePageMeta, LOCAL_BUSINESS_JSONLD } from '@/lib/seo'
import { PAGE_IMAGES } from '@/lib/images'
import { PageHero } from '../components/PageHero'
import { TrustSection } from '../components/TrustSection'
import { ServiceAreasSection } from '../components/ServiceAreasSection'
import { TestimonialsSection } from '../components/TestimonialsSection'
import { ContactPanel } from '../components/ContactPanel'
import { Reveal } from '../components/Reveal'
import { ImageReveal, Parallax } from '../components/motion'

const JSONLD = [LOCAL_BUSINESS_JSONLD]

export default function About() {
  usePageMeta({
    title: 'About Us | Clear Comfort Plumbing, Heating & Cooling',
    description:
      'Clear Comfort Plumbing, Heating & Cooling is locally owned and operated by our family, serving Holly Springs, Apex, Fuquay-Varina, NC and the entire Triangle area.',
    path: '/about-us',
    jsonLd: JSONLD,
  })

  return (
    <>
      <PageHero
        icon={HandHeart}
        eyebrow="Our story"
        title="About Clear Comfort Plumbing, Heating & Cooling"
        lead="We’ve created and strengthened our ties in the community by consistently meeting the highest standards of both residential and commercial service."
        image={PAGE_IMAGES.about}
      />

      <section className="py-16 sm:py-20" aria-labelledby="about-story-heading">
        <div className="container-site">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            {/* Photo column */}
            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-6 -left-6 size-40 rounded-full bg-sky-100/70 blur-2xl"
              />
              <Parallax speed={0.1}>
                <ImageReveal
                  src={PAGE_IMAGES.aboutDetail.src}
                  alt={PAGE_IMAGES.aboutDetail.alt}
                  className="aspect-[4/5] w-full rounded-3xl shadow-lift sm:aspect-[4/3] lg:aspect-[4/5]"
                />
              </Parallax>
              <ImageReveal
                src={PAGE_IMAGES.about.src}
                alt={PAGE_IMAGES.about.alt}
                delay={200}
                className="absolute -right-2 -bottom-8 hidden aspect-square w-40 rounded-2xl border-4 border-white shadow-lift sm:block lg:w-48"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-6 -left-6 -z-10 size-40 rounded-full bg-sky-100/70 blur-2xl"
              />
            </div>

            {/* Story column */}
            <Reveal className="space-y-5 text-[15px] leading-relaxed text-slate-600 sm:text-base">
              <p className="text-eyebrow text-sky-600">Who we are</p>
              <h2 id="about-story-heading" className="text-3xl font-extrabold tracking-tight text-brand-900 sm:text-4xl">
                Locally owned, family operated
              </h2>
              <p>
                At Clear Comfort Plumbing, Heating &amp; Cooling, we prioritize high-quality workmanship and a customer
                service experience that increases trust with every interaction. It’s important that our clients feel they
                have a reliable resource to turn to whenever a plumbing, heating or cooling issue presents itself.
              </p>
              <p>
                Clear Comfort Plumbing, Heating &amp; Cooling is locally owned and operated by our family, which means
                that the work we perform is incredibly important to every member of the team. We encourage anyone
                throughout Holly Springs, NC; Apex, NC; Fuquay-Varina, NC; and the entire Triangle area to give us a call
                for any plumbing or HVAC work, including repairs, installations or maintenance.
              </p>
              <p>
                We’re the experts you can trust for HVAC repair services in Holly Springs, Apex, and Fuquay-Varina. Our
                repair expertise includes plumbing repair and water heater repair. Contact us today to fix an issue with
                your HVAC unit or plumbing system.
              </p>
            </Reveal>
          </div>

          {/* Pull quote */}
          <Reveal className="mx-auto mt-16 max-w-4xl sm:mt-20">
            <blockquote className="relative overflow-hidden rounded-3xl border border-flame-100 bg-gradient-to-br from-flame-50/70 via-white to-brand-50/60 p-8 shadow-card sm:p-12">
              <span
                aria-hidden="true"
                className="absolute top-6 left-6 flex size-11 items-center justify-center rounded-full bg-flame-500 text-white shadow-sm"
              >
                <Quote className="size-5" />
              </span>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -bottom-12 size-48 rounded-full bg-brand-100/50 blur-3xl"
              />
              <p className="relative mt-14 font-display text-xl leading-relaxed font-bold text-brand-900 sm:mt-10 sm:pl-16 sm:text-2xl">
                “We aren’t out to trick you with the ‘cheapest deals’ of the week or by selling you services you don’t
                want. We don’t need to do that! Our entire mission is to provide residential and commercial clients with
                the best services at fair and competitive rates.”
              </p>
            </blockquote>
          </Reveal>
        </div>
      </section>

      <TrustSection />
      <ServiceAreasSection />
      <TestimonialsSection />
      <ContactPanel title="Contact our team for an appointment" />
    </>
  )
}
