import { Link } from 'react-router-dom'
import { Facebook, Mail, MapPin, Phone, Star } from 'lucide-react'
import { BUSINESS, CITY_LINKS } from '@/lib/constants'
import { SERVICES } from '@/lib/content/services'
import { PAGE_IMAGES } from '@/lib/images'
import { Button } from '@/components/ui/Button'
import { track } from '@/lib/analytics'
import { ADMIN_ENABLED } from '@/lib/config'
import { Reveal } from './motion'

const COL_HEADING = 'text-eyebrow mb-4 text-sky-300'
const FOOT_LINK =
  'block py-1 text-sm text-brand-100/80 transition-all duration-200 hover:translate-x-1 hover:text-white'
/** Contact / social rows: lift a hair and brighten on hover. */
const CONTACT_ROW =
  'group flex items-start gap-3 rounded-lg text-brand-100/90 transition-all duration-200 hover:-translate-y-0.5 hover:text-white'

export function Footer() {
  return (
    <footer className="bg-brand-900 pb-24 text-brand-100 lg:pb-0">
      {/* CTA strip */}
      <div className="relative isolate overflow-hidden">
        <img
          src={PAGE_IMAGES.contact.src}
          alt={PAGE_IMAGES.contact.alt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-950/90 via-brand-950/80 to-brand-900/80" aria-hidden="true" />
        <div className="container-site py-12 lg:py-14">
          <Reveal className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
            <div className="max-w-xl">
              <p className="text-eyebrow text-sky-300">Get in touch</p>
              <h2 className="mt-2 font-display text-2xl leading-tight font-bold text-white sm:text-3xl">
                Ready to get your home comfortable again?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-brand-100/85">
                Call or text us, or send a message and tell us what’s going on.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button to="/contact-us" size="lg" onClick={() => track('hero_cta_click', { where: 'footer_cta' })}>
                Schedule Service
              </Button>
              <Button
                href={BUSINESS.phoneHref}
                variant="white"
                size="lg"
                onClick={() => track('phone_click', { where: 'footer_cta' })}
              >
                <Phone className="size-4.5" aria-hidden="true" /> {BUSINESS.phone}
              </Button>
            </div>
          </Reveal>
        </div>
      </div>

      <div className="container-site pt-16 pb-10">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
          <Reveal delay={0}>
            <img src="/brand/logo-white.png" alt={`${BUSINESS.name} logo`} className="h-20 w-auto" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-brand-100/80">
              A locally owned and family-operated plumbing and HVAC company serving Holly Springs, Apex, Fuquay-Varina and
              the entire Triangle area — the clear choice for protecting your home or business from the harsh extremes of
              the North Carolina climate.
            </p>
            <a
              href={BUSINESS.googleReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('review_cta_click', { where: 'footer' })}
              className="group mt-5 inline-flex items-center gap-2 rounded-full border border-brand-700 px-4 py-2 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-400 hover:bg-brand-800 hover:shadow-lg"
            >
              <Star className="size-4 fill-gold text-gold transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
              Review Us on Google
            </a>
          </Reveal>

          <Reveal delay={90}>
            <nav aria-label="Services">
              <p className={COL_HEADING}>Services</p>
              {SERVICES.map((s) => (
                <Link key={s.slug} to={`/${s.slug}`} className={FOOT_LINK}>
                  {s.name}
                </Link>
              ))}
            </nav>
          </Reveal>

          <Reveal delay={180}>
            <nav aria-label="Company">
              <p className={COL_HEADING}>Company</p>
              <Link to="/about-us" className={FOOT_LINK}>
                About Us
              </Link>
              <Link to="/testimonials" className={FOOT_LINK}>
                Reviews
              </Link>
              <Link to="/blog" className={FOOT_LINK}>
                Resources
              </Link>
              <Link to="/faq" className={FOOT_LINK}>
                FAQ
              </Link>
              <Link to="/contact-us" className={FOOT_LINK}>
                Contact Us
              </Link>
              <p className={`${COL_HEADING} mt-6`}>Service Areas</p>
              {CITY_LINKS.map((c) => (
                <Link key={c.slug} to={`/${c.slug}`} className={FOOT_LINK}>
                  {c.name}
                </Link>
              ))}
              <Link to="/service-areas" className={FOOT_LINK}>
                All areas we serve
              </Link>
            </nav>
          </Reveal>

          <Reveal delay={270}>
            <p className={COL_HEADING}>Contact</p>
            <ul className="space-y-3 text-sm">
              <li>
                <a href={BUSINESS.phoneHref} className={CONTACT_ROW} onClick={() => track('phone_click', { where: 'footer' })}>
                  <Phone
                    className="mt-0.5 size-4.5 shrink-0 text-sky-300 transition-transform duration-300 group-hover:-rotate-12"
                    aria-hidden="true"
                  />
                  <span>
                    <span className="block font-semibold text-white">Call or Text</span>
                    {BUSINESS.phone}
                  </span>
                </a>
              </li>
              <li>
                <a href={BUSINESS.emailHref} className={CONTACT_ROW}>
                  <Mail
                    className="mt-0.5 size-4.5 shrink-0 text-sky-300 transition-transform duration-300 group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <span>
                    <span className="block font-semibold text-white">Email</span>
                    {BUSINESS.email}
                  </span>
                </a>
              </li>
              <li className="flex items-start gap-3 text-brand-100/90">
                <MapPin className="mt-0.5 size-4.5 shrink-0 text-sky-300" aria-hidden="true" />
                <span>
                  <span className="block font-semibold text-white">Mailing Address</span>
                  {BUSINESS.mailingAddress}
                </span>
              </li>
              <li>
                <a
                  href={BUSINESS.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${CONTACT_ROW} items-center`}
                >
                  <Facebook
                    className="size-4.5 shrink-0 text-sky-300 transition-transform duration-300 group-hover:scale-110"
                    aria-hidden="true"
                  />
                  Follow us on Facebook
                </a>
              </li>
            </ul>
          </Reveal>
        </div>
      </div>

      <div className="border-t border-brand-800">
        <div className="container-site flex flex-col items-center justify-between gap-2 py-5 text-xs text-brand-100/60 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {BUSINESS.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link to="/privacy-policy" className="transition-colors hover:text-white">
              Privacy Policy
            </Link>
            <Link to="/terms---conditions" className="transition-colors hover:text-white">
              Terms &amp; Conditions
            </Link>
            {/* Only linked when the dashboard is actually part of the build. */}
            {ADMIN_ENABLED && (
              <Link to="/admin" className="transition-colors hover:text-white">
                Staff Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </footer>
  )
}
