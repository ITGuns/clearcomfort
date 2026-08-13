import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Clock3, MapPin } from 'lucide-react'
import { usePageMeta, LOCAL_BUSINESS_JSONLD } from '@/lib/seo'
import { POSTS } from '@/lib/content/posts'
import { ALL_AREAS } from '@/lib/constants'
import { GALLERY, PAGE_IMAGES, SERVICE_IMAGES } from '@/lib/images'
import { Hero } from '../components/Hero'
import { HeroFluid } from '../components/HeroFluid'

/**
 * Hero A/B switch — set to false to revert to the classic gradient hero.
 * The fluid variant renders a live WebGL ink simulation in brand colors
 * (see components/HeroFluid.tsx); it degrades to the classic background
 * under prefers-reduced-motion or without WebGL.
 */
const USE_FLUID_HERO = true
import { ServiceSelector } from '../components/ServiceSelector'
import { HelpFlow } from '../components/HelpFlow'
import { TrustSection } from '../components/TrustSection'
import { TestimonialsSection } from '../components/TestimonialsSection'
import { ServiceAreasSection } from '../components/ServiceAreasSection'
import { FaqSection } from '../components/FaqSection'
import { CtaBanner } from '../components/CtaBanner'
import { SectionHeading } from '../components/SectionHeading'
import { Reveal, Parallax, ImageReveal, prefersReducedMotion } from '../components/motion'
import { Button } from '@/components/ui/Button'

const JSONLD = [LOCAL_BUSINESS_JSONLD]

/** Photo per resource card, varied so the row doesn't repeat. */
const POST_IMAGES = [PAGE_IMAGES.blog, PAGE_IMAGES.crawl3, SERVICE_IMAGES['hvac-repair'].detail]

/** Edge fade for the service-area marquee. */
const EDGE_MASK = 'linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)'

export default function Home() {
  usePageMeta({
    title: 'Clear Comfort Plumbing, Heating & Cooling | Holly Springs, Apex & Fuquay-Varina, NC',
    description:
      'Locally owned plumbing and HVAC company serving Holly Springs, Apex, Fuquay-Varina, NC and the Triangle. HVAC repair, plumbing, water filtration, backflow and crawl space services. Call or text (919) 616-4625.',
    path: '/',
    jsonLd: JSONLD,
  })

  const latestPosts = POSTS.slice(0, 3)
  const galleryRef = useRef<HTMLDivElement>(null)
  /** Every reason the drift is currently held (hover, focus, arrows, offscreen, hidden tab). */
  const holds = useRef(new Set<string>())
  const resumeTimer = useRef(0)

  const holdGallery = (reason: string, held: boolean) => {
    if (held) holds.current.add(reason)
    else holds.current.delete(reason)
  }

  /**
   * The gallery drifts on its own. The photo list is rendered twice and the
   * scroll wraps at the start of the duplicate set, so the loop is seamless.
   * Measured from the DOM rather than scrollWidth/2 — the duplicated track has
   * one fewer gap than two full sets, which would hitch on every wrap.
   * Skipped entirely under prefers-reduced-motion.
   */
  useEffect(() => {
    const el = galleryRef.current
    if (!el || prefersReducedMotion()) return

    const SPEED = 26 // px per second — slow enough to read, fast enough to notice
    let frame = 0
    let last = 0

    const wrapDistance = () => {
      const first = el.children[0] as HTMLElement | undefined
      const duplicate = el.children[GALLERY.length] as HTMLElement | undefined
      return first && duplicate ? duplicate.offsetLeft - first.offsetLeft : 0
    }

    const tick = (now: number) => {
      const dt = last ? Math.min(64, now - last) : 0
      last = now
      if (dt && holds.current.size === 0) {
        const wrap = wrapDistance()
        let next = el.scrollLeft + (SPEED * dt) / 1000
        if (wrap > 0 && next >= wrap) next -= wrap
        el.scrollLeft = next
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    // Don't animate offscreen or in a hidden tab.
    const observer = new IntersectionObserver(([entry]) => holdGallery('offscreen', !entry.isIntersecting), { threshold: 0 })
    observer.observe(el)
    const onVisibility = () => holdGallery('hidden-tab', document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    onVisibility()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      window.clearTimeout(resumeTimer.current)
    }
  }, [])

  const scrollGallery = (dir: -1 | 1) => {
    const el = galleryRef.current
    if (!el) return
    const first = el.children[0] as HTMLElement | undefined
    const duplicate = el.children[GALLERY.length] as HTMLElement | undefined
    const wrap = first && duplicate ? duplicate.offsetLeft - first.offsetLeft : 0
    // Stepping back from the start jumps into the duplicate set so the rail never dead-ends.
    if (dir === -1 && el.scrollLeft <= 4 && wrap > 0) el.scrollLeft = wrap
    // Hand control to the visitor briefly, then resume drifting.
    holdGallery('manual', true)
    window.clearTimeout(resumeTimer.current)
    resumeTimer.current = window.setTimeout(() => holdGallery('manual', false), 2600)
    el.scrollBy({ left: dir * Math.max(280, el.clientWidth * 0.8), behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  return (
    <>
      {USE_FLUID_HERO ? <HeroFluid /> : <Hero />}
      <ServiceSelector />

      {/* Locally owned intro */}
      <section className="py-20 sm:py-24" aria-labelledby="intro-heading">
        <div className="container-site">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Photo collage */}
            <Reveal direction="right" className="relative order-2 lg:order-1">
              <div className="relative mx-auto max-w-lg pb-20 sm:pb-24">
                <div
                  className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-brand-50 via-sky-50 to-flame-50"
                  aria-hidden="true"
                />
                <Parallax speed={0.1} className="relative">
                  <ImageReveal
                    src={PAGE_IMAGES.home.src}
                    alt={PAGE_IMAGES.home.alt}
                    className="aspect-[4/3] w-full rounded-3xl bg-brand-100 shadow-lift"
                  />
                </Parallax>
                <ImageReveal
                  src={PAGE_IMAGES.aboutDetail.src}
                  alt={PAGE_IMAGES.aboutDetail.alt}
                  delay={180}
                  className="absolute right-2 bottom-4 aspect-[4/3] w-40 rounded-2xl bg-brand-100 shadow-lift ring-4 ring-white sm:right-6 sm:w-52"
                />
                <img
                  src="/brand/logo-mark.png"
                  alt="The Clear Comfort emblem — a faucet, a flame, and a snowflake in a circle."
                  loading="lazy"
                  decoding="async"
                  className="absolute bottom-6 left-2 size-20 rounded-2xl bg-white p-2.5 shadow-lift sm:left-4 sm:size-24 motion-safe:animate-float-slow"
                />
              </div>
            </Reveal>

            <div className="order-1 lg:order-2">
              <SectionHeading
                id="intro-heading"
                align="left"
                eyebrow="Locally owned & operated"
                title="A plumbing & HVAC company that treats you like a neighbor"
                lead="A combination of best-in-class work and a customer-first mindset is what puts the team here at Clear Comfort Plumbing, Heating & Cooling head and shoulders above the competition."
              />
              <Reveal delay={120}>
                <p className="mt-5 leading-relaxed text-slate-600">
                  We are a family-owned and locally operated plumbing and HVAC company serving a wide variety of repair
                  and installation needs throughout Holly Springs, NC; Fuquay-Varina, NC; Apex, NC; and the surrounding
                  areas. Our team is standing by to serve homes and businesses in the Triangle with prompt, skilled, and
                  highly competent workmanship — whether that’s eliminating clogs, identifying and repairing leaks,
                  handling water heater replacements, or keeping your space at a comfortable temperature all year long.
                </p>
                <div className="mt-7">
                  <Button to="/about-us" variant="secondary">
                    More About Us <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Service-area marquee — decorative; the same areas are listed accessibly in the service-areas section below. */}
      <div
        className="relative overflow-hidden border-y border-slate-100 bg-slate-50/70 py-3.5"
        aria-hidden="true"
        style={{ maskImage: EDGE_MASK, WebkitMaskImage: EDGE_MASK }}
      >
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex shrink-0 items-center">
              {ALL_AREAS.map((area) => (
                <li key={area} className="flex items-center gap-2.5 px-5">
                  <MapPin className="size-3.5 shrink-0 text-sky-500" />
                  <span className="text-eyebrow text-[11px] whitespace-nowrap text-brand-800/80">{area}</span>
                  <span className="ml-3 size-1 rounded-full bg-slate-300" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <HelpFlow />
      <TrustSection />

      {/* Our work gallery */}
      <section className="overflow-hidden bg-slate-50/70 py-20 sm:py-24" aria-labelledby="our-work-heading">
        <div className="container-site">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              id="our-work-heading"
              align="left"
              eyebrow="Our work"
              title="A look at the systems we service every week"
              lead="Heating and cooling equipment, plumbing repairs, filtration systems and crawl spaces across the Triangle."
            />
            <Reveal delay={120} className="flex gap-2">
              <button
                type="button"
                onClick={() => scrollGallery(-1)}
                aria-label="Show previous photos"
                aria-controls="work-gallery"
                className="flex size-11 items-center justify-center rounded-full border border-brand-200 bg-white text-brand-700 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-50 hover:shadow-lift"
              >
                <ArrowLeft className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollGallery(1)}
                aria-label="Show next photos"
                aria-controls="work-gallery"
                className="flex size-11 items-center justify-center rounded-full border border-brand-200 bg-white text-brand-700 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-50 hover:shadow-lift"
              >
                <ArrowRight className="size-5" aria-hidden="true" />
              </button>
            </Reveal>
          </div>

          <Reveal className="mt-10">
            <div
              id="work-gallery"
              ref={galleryRef}
              role="group"
              aria-label="Photos of the work we do"
              tabIndex={0}
              onMouseEnter={() => holdGallery('hover', true)}
              onMouseLeave={() => holdGallery('hover', false)}
              onFocusCapture={() => holdGallery('focus', true)}
              onBlurCapture={() => holdGallery('focus', false)}
              className="flex gap-4 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              style={{ WebkitMaskImage: EDGE_MASK, maskImage: EDGE_MASK }}
            >
              {/* Rendered twice: the copy is what makes the wrap seamless. */}
              {[...GALLERY, ...GALLERY].map((photo, i) => (
                <div
                  key={`${photo.src}-${i}`}
                  className="zoom-frame aspect-[4/3] w-72 shrink-0 rounded-2xl bg-brand-100 shadow-card transition-shadow duration-300 hover:shadow-lift sm:w-80"
                  aria-hidden={i >= GALLERY.length}
                >
                  <img
                    src={photo.src}
                    alt={i >= GALLERY.length ? '' : photo.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <TestimonialsSection />
      <ServiceAreasSection />

      {/* Resources preview */}
      <section className="py-20 sm:py-24" aria-labelledby="resources-heading">
        <div className="container-site">
          <SectionHeading
            id="resources-heading"
            eyebrow="Resources"
            title="Advice from our technicians"
            lead="Seasonal tips, maintenance checklists and plain-English guides for keeping your home comfortable."
          />
          <ul className="mt-12 grid gap-4 md:grid-cols-3">
            {latestPosts.map((post, i) => (
              <Reveal as="li" key={post.slug} delay={i * 70} direction="up" className="h-full">
                <Link
                  to={`/${post.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift"
                >
                  <div className="zoom-frame relative aspect-[16/9] w-full bg-brand-100">
                    <img
                      src={POST_IMAGES[i % POST_IMAGES.length].src}
                      alt={POST_IMAGES[i % POST_IMAGES.length].alt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-brand-950/45 to-transparent"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <span className="text-eyebrow text-[11px] text-sky-600">{post.category}</span>
                    <h3 className="mt-2.5 font-display text-lg leading-snug font-extrabold text-brand-900 group-hover:text-brand-700">
                      {post.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500">{post.excerpt.slice(0, 140)}…</p>
                    <span className="mt-4 flex items-center justify-between text-xs font-semibold text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock3 className="size-3.5" aria-hidden="true" /> {post.readingTime} min read
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-brand-600 group-hover:text-flame-600">
                        Read <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </ul>
          <Reveal className="mt-8 text-center">
            <Button to="/blog" variant="outline">
              Browse all resources
            </Button>
          </Reveal>
        </div>
      </section>

      {/* FAQ preview */}
      <section className="bg-slate-50/70 py-20 sm:py-24" aria-labelledby="faq-preview-heading">
        <div className="container-site">
          <SectionHeading id="faq-preview-heading" eyebrow="Questions" title="Frequently Asked Questions" />
          <div className="mt-10">
            <FaqSection ids={['hvac-repair-time', 'plumbing-repair-signs', 'water-heater-repair-or-replace', 'areas-served']} />
          </div>
          <Reveal className="mt-8 text-center">
            <Button to="/faq" variant="outline">
              See all FAQs
            </Button>
          </Reveal>
        </div>
      </section>

      <CtaBanner />
    </>
  )
}
