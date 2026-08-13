import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ChevronDown, Phone, Star, X } from 'lucide-react'
import { BUSINESS, CITY_LINKS } from '@/lib/constants'
import { SERVICES, SERVICE_CATEGORIES } from '@/lib/content/services'
import { SERVICE_IMAGES } from '@/lib/images'
import { Button } from '@/components/ui/Button'
import { track } from '@/lib/analytics'
import { prefersReducedMotion } from './motion'

const NAV_LINK =
  'link-underline rounded-full px-3.5 py-2 text-sm font-semibold text-brand-900/80 transition-colors hover:bg-brand-50 hover:text-brand-800 aria-[current=page]:text-flame-600'

const EASE = 'cubic-bezier(0.22,1,0.36,1)'

/** Nudges its child a few pixels toward the pointer. Mouse only, reduced-motion safe. */
function Magnetic({ children, className = '', strength = 3 }: { children: ReactNode; className?: string; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [transform, setTransform] = useState('')

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    const clamp = (n: number) => Math.max(-1, Math.min(1, n))
    const dx = clamp((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2))
    const dy = clamp((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2))
    setTransform(`translate(${(dx * strength).toFixed(2)}px, ${(dy * strength).toFixed(2)}px)`)
  }

  return (
    <span
      ref={ref}
      className={`inline-flex ${className}`}
      onPointerMove={onMove}
      onPointerLeave={() => setTransform('')}
      style={{ transform, transition: `transform 280ms ${EASE}` }}
    >
      {children}
    </span>
  )
}

function MegaMenu({ onNavigate }: { onNavigate: () => void }) {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    // rAF for a clean first paint, timer as a fallback when frames are throttled.
    const frame = requestAnimationFrame(() => setShown(true))
    const timer = window.setTimeout(() => setShown(true), 80)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
    }
  }, [])

  /** Flat row index across all categories, so the stagger reads left-to-right. */
  const offsets = SERVICE_CATEGORIES.reduce<number[]>((acc, _cat, i) => {
    acc.push(i === 0 ? 0 : acc[i - 1] + SERVICE_CATEGORIES[i - 1].slugs.length)
    return acc
  }, [])
  const rowStyle = (index: number) => ({
    opacity: shown ? 1 : 0,
    transform: shown ? 'none' : 'translateY(10px)',
    transition: `opacity 420ms ${EASE} ${60 + index * 35}ms, transform 420ms ${EASE} ${60 + index * 35}ms`,
  })

  return (
    <div className="absolute inset-x-0 top-full pt-3" role="presentation">
      <div className="container-site">
        <div
          className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lift"
          style={{
            opacity: shown ? 1 : 0,
            transform: shown ? 'none' : 'translateY(-10px)',
            transition: `opacity 260ms ${EASE}, transform 340ms ${EASE}`,
          }}
        >
          <div className="grid gap-x-8 gap-y-6 p-8 sm:grid-cols-2 lg:grid-cols-[1.05fr_1.05fr_1.05fr_0.85fr]">
            {SERVICE_CATEGORIES.map((cat, ci) => (
              <div key={cat.label}>
                <p className="text-eyebrow mb-3 text-sky-600" style={rowStyle(offsets[ci])}>
                  {cat.label}
                </p>
                <ul className="space-y-1">
                  {cat.slugs.map((slug, si) => {
                    const s = SERVICES.find((x) => x.slug === slug)!
                    return (
                      <li key={slug} style={rowStyle(offsets[ci] + si + 1)}>
                        <Link
                          to={`/${s.slug}`}
                          onClick={onNavigate}
                          className="group flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-brand-50"
                        >
                          <span className="size-11 shrink-0 overflow-hidden rounded-lg bg-brand-50 ring-1 ring-brand-100/80">
                            <img
                              src={SERVICE_IMAGES[s.slug].banner.src}
                              alt=""
                              aria-hidden="true"
                              loading="lazy"
                              decoding="async"
                              className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                            />
                          </span>
                          <span className="min-w-0">
                            <span className="block font-display text-sm font-bold text-brand-900 group-hover:text-brand-700">
                              {s.navLabel}
                            </span>
                            <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">{s.shortDescription}</span>
                          </span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
            <div
              className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-brand-700 to-brand-900 p-6 text-white"
              style={rowStyle(SERVICES.length)}
            >
              <div>
                <p className="text-eyebrow text-sky-300">Not sure what you need?</p>
                <p className="mt-2 font-display text-lg leading-snug font-bold text-white">
                  Tell us what’s happening and we’ll point you to the right service.
                </p>
              </div>
              <div className="mt-5 flex flex-col gap-2">
                <Button to="/contact-us" variant="primary" size="sm" onClick={onNavigate}>
                  Schedule Service
                </Button>
                <Button href={BUSINESS.phoneHref} variant="white" size="sm" onClick={() => track('phone_click', { where: 'mega_menu' })}>
                  <Phone className="size-4" aria-hidden="true" /> {BUSINESS.phone}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Slides a drawer row in with a stagger based on its position. */
function DrawerItem({ show, index, children }: { show: boolean; index: number; children: ReactNode }) {
  const delay = 70 + index * 45
  return (
    <div
      style={{
        opacity: show ? 1 : 0,
        transform: show ? 'none' : 'translateX(18px)',
        transition: `opacity 420ms ${EASE} ${delay}ms, transform 420ms ${EASE} ${delay}ms`,
      }}
    >
      {children}
    </div>
  )
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [servicesOpen, setServicesOpen] = useState(true)
  const [areasOpen, setAreasOpen] = useState(false)
  const [shown, setShown] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  // Stagger the drawer contents in one frame after it mounts.
  useEffect(() => {
    if (!open) {
      setShown(false)
      return
    }
    const frame = requestAnimationFrame(() => setShown(true))
    const timer = window.setTimeout(() => setShown(true), 80)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
    }
  }, [open])

  // Focus management: move focus in on open, trap Tab, close on Escape.
  useEffect(() => {
    if (!open) return
    panelRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>('button, [href], input, select, [tabindex]:not([tabindex="-1"])')
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Site navigation">
      <div className="absolute inset-0 bg-brand-950/50 backdrop-blur-xs" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col overflow-y-auto bg-white shadow-lift outline-none animate-fade-in"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <img src="/brand/logo.svg" alt={`${BUSINESS.name} logo`} className="h-12 w-auto" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-full p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-brand-800"
          >
            <X className="size-6" aria-hidden="true" />
          </button>
        </div>
        <nav className="flex-1 px-3 py-4">
          <DrawerItem show={shown} index={0}>
            <Link to="/" onClick={onClose} className="block rounded-xl px-4 py-3 font-display font-bold text-brand-900 hover:bg-brand-50">
              Home
            </Link>
          </DrawerItem>
          <DrawerItem show={shown} index={1}>
            <button
              type="button"
              className="flex w-full items-center justify-between rounded-xl px-4 py-3 font-display font-bold text-brand-900 hover:bg-brand-50"
              aria-expanded={servicesOpen}
              onClick={() => setServicesOpen(!servicesOpen)}
            >
              Services
              <ChevronDown className={`size-5 transition-transform ${servicesOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {servicesOpen && (
              <div className="mb-1 space-y-3 px-2 pt-1 pb-2">
                {SERVICE_CATEGORIES.map((cat) => (
                  <div key={cat.label}>
                    <p className="text-eyebrow px-3 pb-1 text-[11px] text-sky-600">{cat.label}</p>
                    {cat.slugs.map((slug) => {
                      const s = SERVICES.find((x) => x.slug === slug)!
                      return (
                        <Link
                          key={slug}
                          to={`/${s.slug}`}
                          onClick={onClose}
                          className="group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-brand-50 hover:text-brand-800"
                        >
                          <span className="size-9 shrink-0 overflow-hidden rounded-lg bg-brand-50">
                            <img
                              src={SERVICE_IMAGES[s.slug].banner.src}
                              alt=""
                              aria-hidden="true"
                              loading="lazy"
                              decoding="async"
                              className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                            />
                          </span>
                          {s.navLabel}
                        </Link>
                      )
                    })}
                  </div>
                ))}
              </div>
            )}
          </DrawerItem>
          <DrawerItem show={shown} index={2}>
            <Link to="/about-us" onClick={onClose} className="block rounded-xl px-4 py-3 font-display font-bold text-brand-900 hover:bg-brand-50">
              About Us
            </Link>
          </DrawerItem>
          <DrawerItem show={shown} index={3}>
            <Link to="/testimonials" onClick={onClose} className="block rounded-xl px-4 py-3 font-display font-bold text-brand-900 hover:bg-brand-50">
              Reviews
            </Link>
          </DrawerItem>
          <DrawerItem show={shown} index={4}>
            <button
              type="button"
              className="flex w-full items-center justify-between rounded-xl px-4 py-3 font-display font-bold text-brand-900 hover:bg-brand-50"
              aria-expanded={areasOpen}
              onClick={() => setAreasOpen(!areasOpen)}
            >
              Service Areas
              <ChevronDown className={`size-5 transition-transform ${areasOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {areasOpen && (
              <div className="px-2 pt-1 pb-2">
                <Link to="/service-areas" onClick={onClose} className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-brand-50">
                  All service areas
                </Link>
                {CITY_LINKS.map((c) => (
                  <Link
                    key={c.slug}
                    to={`/${c.slug}`}
                    onClick={onClose}
                    className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-brand-50"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            )}
          </DrawerItem>
          <DrawerItem show={shown} index={5}>
            <Link to="/blog" onClick={onClose} className="block rounded-xl px-4 py-3 font-display font-bold text-brand-900 hover:bg-brand-50">
              Resources
            </Link>
          </DrawerItem>
          <DrawerItem show={shown} index={6}>
            <Link to="/faq" onClick={onClose} className="block rounded-xl px-4 py-3 font-display font-bold text-brand-900 hover:bg-brand-50">
              FAQ
            </Link>
          </DrawerItem>
          <DrawerItem show={shown} index={7}>
            <Link to="/contact-us" onClick={onClose} className="block rounded-xl px-4 py-3 font-display font-bold text-brand-900 hover:bg-brand-50">
              Contact
            </Link>
          </DrawerItem>
        </nav>
        <DrawerItem show={shown} index={8}>
          <div className="space-y-2.5 border-t border-slate-100 px-5 py-5">
            <Button to="/contact-us" size="lg" className="w-full" onClick={onClose}>
              Schedule Service
            </Button>
            <Button
              href={BUSINESS.phoneHref}
              variant="outline"
              size="lg"
              className="w-full"
              onClick={() => track('phone_click', { where: 'mobile_menu' })}
            >
              <Phone className="size-4.5" aria-hidden="true" /> Call or Text {BUSINESS.phone}
            </Button>
          </div>
        </DrawerItem>
      </div>
    </div>
  )
}

const BAR = 'absolute top-1/2 left-1/2 block h-0.5 w-5 rounded-full bg-current'

export function Navbar() {
  const [megaOpen, setMegaOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [progress, setProgress] = useState(0)
  const headerRef = useRef<HTMLElement>(null)
  const servicesBtnRef = useRef<HTMLButtonElement>(null)
  const menuBtnRef = useRef<HTMLButtonElement>(null)
  const location = useLocation()

  // Scroll state + reading-progress, both computed once per animation frame.
  useEffect(() => {
    let frame = 0
    const compute = () => {
      frame = 0
      const y = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      setScrolled(y > 8)
      setProgress(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(compute)
    }
    compute()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [location.pathname])

  useEffect(() => {
    setMegaOpen(false)
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!megaOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false)
        servicesBtnRef.current?.focus()
      }
    }
    const onClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setMegaOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('click', onClick)
    }
  }, [megaOpen])

  return (
    <>
      {/* Reading progress — a page-level hairline, kept off the nav pill so the capsule stays clean. */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]" aria-hidden="true">
        <div
          className="h-full origin-left bg-gradient-to-r from-brand-600 via-sky-400 to-flame-500"
          style={{ width: `${(progress * 100).toFixed(2)}%` }}
        />
      </div>

      {/* Announcement bar — scrolls away, leaving the nav pill floating on its own. */}
      <div className="bg-brand-800 text-white">
        <div className="container-site flex h-9 items-center justify-between text-xs font-semibold">
          <a
            href={BUSINESS.googleReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1.5 opacity-90 transition-opacity hover:opacity-100"
            onClick={() => track('review_cta_click', { where: 'topbar' })}
          >
            <Star className="size-3.5 fill-gold text-gold transition-transform duration-300 group-hover:scale-125" aria-hidden="true" />
            Review Us on Google!
          </a>
          <a
            href={BUSINESS.phoneHref}
            className="group inline-flex items-center gap-1.5 opacity-90 transition-opacity hover:opacity-100"
            onClick={() => track('phone_click', { where: 'topbar' })}
          >
            <Phone className="size-3.5 transition-transform duration-300 group-hover:-rotate-12" aria-hidden="true" />
            Call or Text: {BUSINESS.phone}
          </a>
        </div>
      </div>

      {/* Main nav — a floating, fully-rounded pill that detaches from the page edges */}
      <header ref={headerRef} className="sticky top-0 z-40 pt-2.5 sm:pt-3.5">
        <div className="relative">
          <div className="container-site">
            <div
              className={`relative rounded-full border transition-all duration-300 ${
                scrolled || megaOpen
                  ? 'border-white/70 bg-white/85 shadow-lift backdrop-blur-xl'
                  : 'border-slate-200/70 bg-white/95 shadow-card backdrop-blur-md'
              }`}
            >
              <div className="flex h-16 items-center justify-between gap-4 px-4 sm:h-17 sm:px-5">
            <Link to="/" className="group shrink-0" aria-label={`${BUSINESS.name} — home`}>
              <img
                src="/brand/logo.svg"
                alt={`${BUSINESS.name} logo`}
                className="h-13 w-auto transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
            </Link>

            <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
              <button
                ref={servicesBtnRef}
                type="button"
                className={`${NAV_LINK} inline-flex items-center gap-1 ${megaOpen ? 'bg-brand-50 text-brand-800' : ''}`}
                aria-expanded={megaOpen}
                aria-haspopup="true"
                onClick={() => setMegaOpen(!megaOpen)}
              >
                Services
                <ChevronDown className={`size-4 transition-transform ${megaOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              <NavLink to="/about-us" className={NAV_LINK}>
                About
              </NavLink>
              <NavLink to="/testimonials" className={NAV_LINK}>
                Reviews
              </NavLink>
              <NavLink to="/service-areas" className={NAV_LINK}>
                Service Areas
              </NavLink>
              <NavLink to="/blog" className={NAV_LINK}>
                Resources
              </NavLink>
              <NavLink to="/contact-us" className={NAV_LINK}>
                Contact
              </NavLink>
            </nav>

            <div className="hidden items-center gap-2.5 lg:flex">
              <a
                href={BUSINESS.phoneHref}
                className="group inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-bold text-brand-800 transition-colors hover:bg-brand-50"
                onClick={() => track('phone_click', { where: 'navbar' })}
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition-colors duration-300 group-hover:bg-brand-600 group-hover:text-white">
                  <Phone className="size-4" aria-hidden="true" />
                </span>
                {BUSINESS.phone}
              </a>
              <Magnetic>
                <Button to="/contact-us" onClick={() => track('hero_cta_click', { where: 'navbar' })}>
                  Schedule Service
                </Button>
              </Magnetic>
            </div>

            <button
              ref={menuBtnRef}
              type="button"
              className="rounded-full p-2.5 text-brand-900 transition-colors hover:bg-brand-50 lg:hidden"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              <span className="relative block size-6" aria-hidden="true">
                <span
                  className={BAR}
                  style={{
                    transform: mobileOpen ? 'translate(-50%,-50%) rotate(45deg)' : 'translate(-50%,-50%) translateY(-6px)',
                    transition: `transform 340ms ${EASE}`,
                  }}
                />
                <span
                  className={BAR}
                  style={{
                    transform: 'translate(-50%,-50%)',
                    opacity: mobileOpen ? 0 : 1,
                    transition: 'opacity 200ms ease',
                  }}
                />
                <span
                  className={BAR}
                  style={{
                    transform: mobileOpen ? 'translate(-50%,-50%) rotate(-45deg)' : 'translate(-50%,-50%) translateY(6px)',
                    transition: `transform 340ms ${EASE}`,
                  }}
                />
              </span>
            </button>
          </div>

            </div>
          </div>

          {megaOpen && <MegaMenu onNavigate={() => setMegaOpen(false)} />}
        </div>

        <MobileMenu
          open={mobileOpen}
          onClose={() => {
            setMobileOpen(false)
            menuBtnRef.current?.focus()
          }}
        />
      </header>
    </>
  )
}
