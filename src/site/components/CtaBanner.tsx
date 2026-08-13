import { Phone } from 'lucide-react'
import { BUSINESS } from '@/lib/constants'
import { Button } from '@/components/ui/Button'
import { Reveal } from './Reveal'
import { track } from '@/lib/analytics'

interface CtaBannerProps {
  title?: string
  lead?: string
  ctaLabel?: string
}

export function CtaBanner({
  title = 'Ready to get your comfort back?',
  lead = 'When it comes to protecting your home or business from the harsh extremes of the North Carolina climate, Clear Comfort Plumbing, Heating & Cooling is the clear choice.',
  ctaLabel = 'Schedule Service',
}: CtaBannerProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 py-18 sm:py-20" aria-labelledby="cta-heading">
      {/* ambient brand shapes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 -left-24 size-80 rounded-full bg-sky-400/15 blur-3xl motion-safe:animate-drift" />
        <div className="absolute -right-20 -bottom-32 size-96 rounded-full bg-flame-500/15 blur-3xl" />
        <img src="/brand/logo-mark.png" alt="" className="absolute -right-10 top-1/2 w-72 -translate-y-1/2 opacity-[0.06]" />
      </div>
      <div className="container-site relative">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 id="cta-heading" className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-brand-100/85 sm:text-lg">{lead}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button to="/contact-us" size="lg" onClick={() => track('hero_cta_click', { where: 'cta_banner' })}>
              {ctaLabel}
            </Button>
            <Button href={BUSINESS.phoneHref} variant="white" size="lg" onClick={() => track('phone_click', { where: 'cta_banner' })}>
              <Phone className="size-4.5" aria-hidden="true" />
              Call or Text {BUSINESS.phone}
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
