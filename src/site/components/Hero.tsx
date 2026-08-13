import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Droplets, Flame, Phone, Snowflake, Star } from 'lucide-react'
import { BUSINESS } from '@/lib/constants'
import { Button } from '@/components/ui/Button'
import { track } from '@/lib/analytics'

/**
 * Homepage hero — layered gradient mesh in brand colors with the three logo
 * motifs (flame / snowflake / droplet) floating in glass tiles. Subtle
 * pointer parallax, fully disabled under prefers-reduced-motion.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const [parallax, setParallax] = useState({ x: 0, y: 0 })
  const reducedMotion = useRef(false)

  useEffect(() => {
    reducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  const onPointerMove = (e: React.PointerEvent) => {
    if (reducedMotion.current || e.pointerType !== 'mouse') return
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    setParallax({
      x: (e.clientX - rect.left) / rect.width - 0.5,
      y: (e.clientY - rect.top) / rect.height - 0.5,
    })
  }

  const layer = (depth: number) =>
    reducedMotion.current ? undefined : { transform: `translate(${parallax.x * depth}px, ${parallax.y * depth}px)` }

  return (
    <section
      ref={ref}
      onPointerMove={onPointerMove}
      className="relative overflow-hidden bg-brand-950 pt-16 pb-28 sm:pt-24 sm:pb-36"
      aria-labelledby="hero-heading"
    >
      {/* gradient mesh */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 -left-32 size-[34rem] rounded-full bg-brand-600/40 blur-3xl motion-safe:animate-drift" />
        <div className="absolute top-10 right-[-10%] size-[30rem] rounded-full bg-sky-500/25 blur-3xl" />
        <div className="absolute bottom-[-30%] left-1/3 size-[28rem] rounded-full bg-flame-600/20 blur-3xl" />
        {/* fine grid texture */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.35) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
          }}
        />
      </div>

      <div className="container-site relative">
        <div className="grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="max-w-2xl">
            <p className="text-eyebrow mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sky-300 animate-fade-up">
              <span className="size-1.5 rounded-full bg-flame-400" aria-hidden="true" />
              Locally owned &amp; operated · Holly Springs, NC
            </p>
            <h1
              id="hero-heading"
              className="text-4xl leading-[1.08] font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl animate-fade-up"
              style={{ animationDelay: '80ms' }}
            >
              The clear choice for your home’s <span className="text-sky-400">comfort</span>.
            </h1>
            <p
              className="mt-6 max-w-xl text-base leading-relaxed text-brand-100/85 sm:text-lg animate-fade-up"
              style={{ animationDelay: '160ms' }}
            >
              Professional HVAC, plumbing, water filtration, backflow, and crawl-space services for homeowners and
              businesses throughout the Triangle area.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3 animate-fade-up" style={{ animationDelay: '240ms' }}>
              <Button to="/contact-us" size="lg" onClick={() => track('hero_cta_click', { where: 'hero' })}>
                Schedule Service
              </Button>
              <Button href={BUSINESS.phoneHref} variant="white" size="lg" onClick={() => track('phone_click', { where: 'hero' })}>
                <Phone className="size-4.5" aria-hidden="true" />
                Call {BUSINESS.phone}
              </Button>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-brand-100/70 animate-fade-up" style={{ animationDelay: '320ms' }}>
              <Link to="/testimonials" className="inline-flex items-center gap-1.5 underline-offset-4 hover:text-white hover:underline">
                <Star className="size-4 fill-star text-star" aria-hidden="true" />
                Read our customer reviews
              </Link>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-1 rounded-full bg-brand-100/40" aria-hidden="true" />
                Residential &amp; commercial
              </span>
              <a
                href={BUSINESS.smsHref}
                className="inline-flex items-center gap-1.5 font-semibold text-sky-300 underline-offset-4 hover:underline"
                onClick={() => track('phone_click', { where: 'hero_urgent' })}
              >
                Urgent issue? Text us now →
              </a>
            </div>
          </div>

          {/* Visual: logo mark + floating service tiles */}
          <div className="relative mx-auto hidden aspect-square w-full max-w-sm lg:block" aria-hidden="true">
            <div className="absolute inset-6 rounded-full bg-gradient-to-br from-white/10 to-white/0 ring-1 ring-white/10" style={layer(10)} />
            <img
              src="/brand/logo-mark.png"
              alt=""
              className="absolute inset-0 m-auto w-64 drop-shadow-2xl"
              style={layer(18)}
            />
            <div
              className="absolute -left-2 top-10 flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md motion-safe:animate-float"
              style={layer(28)}
            >
              <Flame className="size-5 text-flame-400" />
              <span className="font-display text-sm font-bold text-white">Heating</span>
            </div>
            <div
              className="absolute right-0 top-1/4 flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md motion-safe:animate-float-slow"
              style={layer(34)}
            >
              <Snowflake className="size-5 text-sky-300" />
              <span className="font-display text-sm font-bold text-white">Cooling</span>
            </div>
            <div
              className="absolute bottom-12 left-8 flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md motion-safe:animate-float"
              style={{ ...layer(24), animationDelay: '1.2s' }}
            >
              <Droplets className="size-5 text-sky-400" />
              <span className="font-display text-sm font-bold text-white">Plumbing</span>
            </div>
          </div>
        </div>
      </div>

      {/* bottom curve into the page */}
      <svg
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-14 w-full text-white sm:h-20"
        viewBox="0 0 1440 96"
        preserveAspectRatio="none"
        fill="currentColor"
      >
        <path d="M0,64 C240,96 480,96 720,72 C960,48 1200,32 1440,56 L1440,96 L0,96 Z" />
      </svg>
    </section>
  )
}
