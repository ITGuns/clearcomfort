import { BadgeCheck, HandHeart, Home, MapPin, Receipt, Sparkles } from 'lucide-react'
import { SectionHeading } from './SectionHeading'
import { Reveal, CountUp } from './motion'
import { ALL_AREAS } from '@/lib/constants'
import { SERVICES } from '@/lib/content/services'
import { TESTIMONIALS } from '@/lib/content/testimonials'

/** Trust points drawn from the company's own copy — no invented claims. */
const POINTS = [
  {
    Icon: HandHeart,
    title: 'Locally owned & family-operated',
    text: 'Clear Comfort is owned and operated by our family — the work we perform is incredibly important to every member of the team.',
  },
  {
    Icon: Home,
    title: 'Residential & commercial',
    text: 'Homes and businesses across the Triangle trust us for HVAC, plumbing, filtration, backflow and crawl space work.',
  },
  {
    Icon: Receipt,
    title: 'Straightforward pricing',
    text: 'We’re not out to trick you with “cheapest deals” or sell services you don’t want — just fair, competitive rates and a cost estimate up front.',
  },
  {
    Icon: BadgeCheck,
    title: 'High-quality workmanship',
    text: 'We prioritize best-in-class work and a customer service experience that increases trust with every interaction.',
  },
  {
    Icon: Sparkles,
    title: 'Respect for your home',
    text: 'Our team handles the cleanup when the project is complete, and walks you through the finished work.',
  },
  {
    Icon: MapPin,
    title: 'A reliable local resource',
    text: 'It’s important to us that our clients have a reliable resource to turn to whenever a plumbing, heating or cooling issue presents itself.',
  },
]

/** Every figure below is counted from the site's own content — nothing invented. */
const STATS: { value: number; suffix?: string; label: string }[] = [
  { value: SERVICES.length, label: 'Service specialties' },
  { value: ALL_AREAS.length, label: 'Triangle-area communities served' },
  { value: TESTIMONIALS.length, label: '5-star reviews on Facebook & Housecall Pro' },
  { value: 100, suffix: '%', label: 'Locally owned & operated' },
]

export function TrustSection() {
  return (
    <section className="py-20 sm:py-24" aria-labelledby="trust-heading">
      <div className="container-site">
        <SectionHeading
          id="trust-heading"
          eyebrow="Why Clear Comfort"
          title="A customer-first company, head and shoulders above"
          lead="A combination of best-in-class work and a customer-first mindset is what puts the team at Clear Comfort Plumbing, Heating & Cooling ahead of the competition."
        />

        <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-100 bg-slate-100 shadow-card lg:grid-cols-4">
          {STATS.map((stat, i) => (
            <Reveal
              key={stat.label}
              delay={i * 90}
              direction="up"
              className="flex flex-col justify-center bg-white px-5 py-7 text-center hover:bg-brand-50/60"
            >
              <dt className="order-2 mt-2 text-[13px] leading-snug font-semibold text-slate-500">{stat.label}</dt>
              <dd className="order-1 font-display text-4xl font-extrabold tracking-tight text-brand-700 sm:text-5xl">
                <CountUp to={stat.value} suffix={stat.suffix} />
              </dd>
            </Reveal>
          ))}
        </dl>

        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {POINTS.map((p, i) => (
            <Reveal as="li" key={p.title} delay={i * 70} direction="up" className="h-full">
              <div className="group flex h-full gap-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition-all duration-300 group-hover:bg-brand-600 group-hover:text-white">
                  <p.Icon className="size-5.5 transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-[15px] font-extrabold text-brand-900">{p.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{p.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
