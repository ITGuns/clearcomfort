import { useEffect, useState } from 'react'
import { BUSINESS } from '@/lib/constants'

const SESSION_KEY = 'cc_loader_shown'

/**
 * Brand intro loader — plays once per browser session (never on repeat
 * navigations, never for reduced-motion visitors) so it stays a moment of
 * polish rather than a toll booth. Content renders underneath the whole time;
 * the overlay is `aria-hidden` and self-dismisses.
 */
export function Loader() {
  const [show, setShow] = useState(() => {
    if (typeof window === 'undefined') return false
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    try {
      return sessionStorage.getItem(SESSION_KEY) !== 'true'
    } catch {
      return false
    }
  })
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    if (!show) return
    try {
      sessionStorage.setItem(SESSION_KEY, 'true')
    } catch {
      /* private mode */
    }
    document.body.style.overflow = 'hidden'
    const startLeave = setTimeout(() => setLeaving(true), 1100)
    const done = setTimeout(() => setShow(false), 1850)
    // Safety valve: never trap the page if a timer is throttled.
    const failsafe = setTimeout(() => setShow(false), 4000)
    return () => {
      clearTimeout(startLeave)
      clearTimeout(done)
      clearTimeout(failsafe)
      document.body.style.overflow = ''
    }
  }, [show])

  if (!show) return null

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-950"
      style={{
        opacity: leaving ? 0 : 1,
        transition: 'opacity 700ms cubic-bezier(0.22,1,0.36,1)',
        pointerEvents: leaving ? 'none' : 'auto',
      }}
    >
      {/* ambient brand glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 size-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-600/25 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 size-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-500/20 blur-3xl" />
      </div>

      <div className="relative flex flex-col items-center">
        <img
          src="/brand/logo-mark.png"
          alt=""
          className="w-24 sm:w-28"
          style={{ animation: 'loader-pop 900ms cubic-bezier(0.22,1,0.36,1) both' }}
        />
        <img
          src="/brand/logo-white.png"
          alt=""
          className="mt-5 w-48 sm:w-56"
          style={{ animation: 'loader-pop 900ms cubic-bezier(0.22,1,0.36,1) 160ms both' }}
        />
        {/* progress sweep */}
        <div className="mt-7 h-0.5 w-40 overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full w-full rounded-full bg-gradient-to-r from-sky-400 via-white to-flame-500"
            style={{ animation: 'loader-sweep 1200ms cubic-bezier(0.5,0,0.2,1) both' }}
          />
        </div>
        <p className="mt-4 text-xs font-semibold tracking-[0.2em] text-brand-100/60 uppercase">
          {BUSINESS.city}, {BUSINESS.state}
        </p>
      </div>
    </div>
  )
}
