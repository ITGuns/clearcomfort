import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Droplets, Flame, Phone, Snowflake, Star } from 'lucide-react'
import { BUSINESS } from '@/lib/constants'
import { Button } from '@/components/ui/Button'
import { track } from '@/lib/analytics'

/**
 * Experimental hero variant: a live WebGL fluid-ink background in brand colors
 * (sky→brand-blue with occasional flame streaks over brand-navy), with
 * word-by-word headline reveal. Falls back to the static gradient when
 * prefers-reduced-motion is set or WebGL is unavailable, and pauses the
 * simulation whenever the hero is offscreen.
 *
 * Toggle between this and the classic <Hero/> via USE_FLUID_HERO in Home.tsx.
 */

function useWordReveal() {
  const [revealed, setRevealed] = useState(false)
  useEffect(() => {
    // A timer, not requestAnimationFrame: rAF is suspended in background tabs,
    // which would leave the headline invisible until the tab is focused.
    const id = setTimeout(() => setRevealed(true), 16)
    return () => clearTimeout(id)
  }, [])
  return revealed
}

function Words({
  text,
  revealed,
  baseDelay,
  stagger,
  duration,
  fromY,
  render,
}: {
  text: string
  revealed: boolean
  baseDelay: number
  stagger: number
  duration: number
  fromY: number
  render?: (word: string, i: number) => React.ReactNode
}) {
  return (
    <>
      {text.split(' ').map((word, i) => (
        <span key={i} className="inline-block whitespace-pre">
          <span
            className="inline-block will-change-transform"
            style={{
              opacity: revealed ? 1 : 0,
              transform: revealed ? 'none' : `translateY(${fromY}px)`,
              transition: `opacity ${duration}ms cubic-bezier(0.33,1,0.68,1) ${baseDelay + i * stagger}ms, transform ${duration}ms cubic-bezier(0.33,1,0.68,1) ${baseDelay + i * stagger}ms`,
            }}
          >
            {render ? render(word, i) : word}
          </span>
          {i < text.split(' ').length - 1 ? ' ' : ''}
        </span>
      ))}
    </>
  )
}

export function HeroFluid() {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [fluidActive, setFluidActive] = useState(false)
  const revealed = useWordReveal()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const probe = document.createElement('canvas')
    if (!probe.getContext('webgl2') && !probe.getContext('webgl')) return

    let sim: { destroy: () => void; setPaused: (p: boolean) => void } | null = null
    let cancelled = false
    let observer: IntersectionObserver | null = null
    const onVisibility = () => sim?.setPaused(document.hidden)

    // Loaded on demand so the ~30 kB engine never lands in the main bundle —
    // pages without the hero, reduced-motion users and non-WebGL devices
    // never download it.
    import('./fluid/fluidSimulation')
      .then(({ default: fluidSimulation }) => {
        if (cancelled) return
        sim = fluidSimulation(canvas)
        setFluidActive(true)
        observer = new IntersectionObserver(([entry]) => sim?.setPaused(!entry.isIntersecting), { threshold: 0 })
        if (sectionRef.current) observer.observe(sectionRef.current)
        document.addEventListener('visibilitychange', onVisibility)
      })
      .catch(() => {
        /* GPU/context/network failure — the static fallback stays */
      })

    return () => {
      cancelled = true
      observer?.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      sim?.destroy()
      setFluidActive(false)
    }
  }, [])

  const headingDelay = 480
  const subDelay = 1150

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-brand-950 pt-16 pb-28 sm:pt-24 sm:pb-36"
      aria-labelledby="hero-heading"
    >
      {/* Fluid canvas (or static fallback beneath it) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {!fluidActive && (
          <>
            <div className="absolute -top-40 -left-32 size-[34rem] rounded-full bg-brand-600/40 blur-3xl" />
            <div className="absolute top-10 right-[-10%] size-[30rem] rounded-full bg-sky-500/25 blur-3xl" />
            <div className="absolute bottom-[-30%] left-1/3 size-[28rem] rounded-full bg-flame-600/20 blur-3xl" />
          </>
        )}
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-90" />
        {/* Two-part scrim: a global wash plus a heavier veil over the text column,
            so copy stays legible wherever the ink drifts. */}
        <div className="absolute inset-0 bg-brand-950/35" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(22,35,60,0.92) 0%, rgba(22,35,60,0.80) 34%, rgba(22,35,60,0.42) 62%, rgba(22,35,60,0.18) 100%)',
          }}
        />
      </div>

      <div className="container-site relative">
        <div className="grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="max-w-2xl">
            <p className="text-eyebrow mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sky-300 backdrop-blur-sm animate-fade-up">
              <span className="size-1.5 rounded-full bg-flame-400" aria-hidden="true" />
              Locally owned &amp; operated · Holly Springs, NC
            </p>
            <h1 id="hero-heading" className="text-4xl leading-[1.12] font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              <Words
                text="The clear choice for your home’s comfort."
                revealed={revealed}
                baseDelay={headingDelay}
                stagger={85}
                duration={720}
                fromY={26}
                render={(word) => (word === 'comfort.' ? <span className="text-sky-400">{word}</span> : word)}
              />
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-brand-100/90 sm:text-lg">
              <Words
                text="Professional HVAC, plumbing, water filtration, backflow, and crawl-space services for homeowners and businesses throughout the Triangle area."
                revealed={revealed}
                baseDelay={subDelay}
                stagger={22}
                duration={600}
                fromY={14}
              />
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3 animate-fade-up" style={{ animationDelay: '1450ms' }}>
              <Button to="/contact-us" size="lg" onClick={() => track('hero_cta_click', { where: 'hero' })}>
                Schedule Service
              </Button>
              <Button href={BUSINESS.phoneHref} variant="white" size="lg" onClick={() => track('phone_click', { where: 'hero' })}>
                <Phone className="size-4.5" aria-hidden="true" />
                Call {BUSINESS.phone}
              </Button>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-brand-100/70 animate-fade-up" style={{ animationDelay: '1650ms' }}>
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

          {/* Visual: logo mark + floating service tiles over the fluid */}
          <div className="relative mx-auto hidden aspect-square w-full max-w-sm lg:block animate-fade-up" style={{ animationDelay: '900ms' }} aria-hidden="true">
            <div className="absolute inset-6 rounded-full bg-gradient-to-br from-white/10 to-white/0 ring-1 ring-white/10" />
            <img src="/brand/logo-mark.png" alt="" className="absolute inset-0 m-auto w-64 drop-shadow-2xl" />
            <div className="absolute -left-2 top-10 flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md motion-safe:animate-float">
              <Flame className="size-5 text-flame-400" />
              <span className="font-display text-sm font-bold text-white">Heating</span>
            </div>
            <div className="absolute right-0 top-1/4 flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md motion-safe:animate-float-slow">
              <Snowflake className="size-5 text-sky-300" />
              <span className="font-display text-sm font-bold text-white">Cooling</span>
            </div>
            <div
              className="absolute bottom-12 left-8 flex items-center gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md motion-safe:animate-float"
              style={{ animationDelay: '1.2s' }}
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
