import { Star } from 'lucide-react'
import { usePageMeta } from '@/lib/seo'
import type { SiteImage } from '@/lib/images'
import { PAGE_IMAGES, SERVICE_IMAGES } from '@/lib/images'
import { PageHero } from '../components/PageHero'
import { TestimonialsSection } from '../components/TestimonialsSection'
import { ContactPanel } from '../components/ContactPanel'
import { Reveal } from '../components/Reveal'

/** Photo band under the hero — real jobs, not stock decoration. */
const BAND: SiteImage[] = [
  PAGE_IMAGES.home,
  SERVICE_IMAGES.plumbing.banner,
  SERVICE_IMAGES['crawl-space-services'].banner,
  SERVICE_IMAGES['hvac-repair'].detail,
]

export default function Reviews() {
  usePageMeta({
    title: 'Customer Reviews & Testimonials | Clear Comfort Plumbing, Heating & Cooling',
    description:
      'Read real reviews from Clear Comfort customers across Holly Springs, Apex and Fuquay-Varina, NC — via Facebook and Housecall Pro.',
    path: '/testimonials',
  })

  return (
    <>
      <PageHero
        icon={Star}
        eyebrow="Testimonials"
        title="Don’t just take our word for it"
        lead="See what our customers are saying about working with Clear Comfort Plumbing, Heating & Cooling."
        image={PAGE_IMAGES.testimonials}
      />

      <section className="pt-14 sm:pt-16" aria-labelledby="reviews-band-heading">
        <div className="container-site">
          <Reveal className="mb-6 text-center">
            <h2 id="reviews-band-heading" className="text-eyebrow text-sky-600">
              Our work
            </h2>
          </Reveal>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {BAND.map((photo, i) => (
              <Reveal as="li" key={photo.src} delay={i * 80}>
                <div className="zoom-frame group relative aspect-[4/3] w-full rounded-2xl border border-slate-100 shadow-card transition-shadow hover:shadow-lift">
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 size-full rounded-2xl object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-2xl bg-gradient-to-t from-brand-950/45 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  />
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Hover lift for the review cards rendered by TestimonialsSection */}
      <div className="[&_li:hover_figure]:-translate-y-1 [&_li:hover_figure]:border-brand-200 [&_li:hover_figure]:shadow-lift [&_li_figure]:transition-all [&_li_figure]:duration-300">
        <TestimonialsSection full />
      </div>

      <ContactPanel title="Experience it for yourself" />
    </>
  )
}
