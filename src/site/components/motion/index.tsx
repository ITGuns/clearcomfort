import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

/** True when the visitor asked for reduced motion. */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Fires once when the element first scrolls into view.
 *
 * Belt and braces on purpose: an IntersectionObserver plus a geometry check on
 * mount and on scroll. Content that is merely *animated* in must never be able
 * to stay invisible because an observer callback was missed or throttled.
 */
export function useInView<T extends HTMLElement>(options?: IntersectionObserverInit) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefersReducedMotion()) {
      setInView(true)
      return
    }

    let done = false
    const reveal = () => {
      if (done) return
      done = true
      setInView(true)
      observer.disconnect()
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
    const check = () => {
      const rect = el.getBoundingClientRect()
      if (rect.top < window.innerHeight - 40 && rect.bottom > 0) reveal()
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) reveal()
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px', ...options },
    )
    observer.observe(el)
    check() // already on screen at mount
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)

    return () => {
      done = true
      observer.disconnect()
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [options])

  return { ref, inView }
}

type Direction = 'up' | 'down' | 'left' | 'right' | 'scale' | 'none'

const OFFSETS: Record<Direction, string> = {
  up: 'translateY(28px)',
  down: 'translateY(-28px)',
  left: 'translateX(34px)',
  right: 'translateX(-34px)',
  scale: 'scale(0.94)',
  none: 'none',
}

/** Directional scroll reveal with optional stagger delay. */
export function Reveal({
  children,
  delay = 0,
  direction = 'up',
  duration = 700,
  className = '',
  as: Tag = 'div',
}: {
  children: ReactNode
  delay?: number
  direction?: Direction
  duration?: number
  className?: string
  as?: 'div' | 'section' | 'li' | 'article' | 'span'
}) {
  const { ref, inView } = useInView<HTMLDivElement>()
  return (
    <Tag
      ref={ref as never}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? 'none' : OFFSETS[direction],
        transition: `opacity ${duration}ms cubic-bezier(0.22,1,0.36,1) ${delay}ms, transform ${duration}ms cubic-bezier(0.22,1,0.36,1) ${delay}ms`,
        willChange: inView ? 'auto' : 'opacity, transform',
      }}
    >
      {children}
    </Tag>
  )
}

/** Vertical parallax driven by scroll position. Disabled under reduced motion. */
export function Parallax({
  children,
  speed = 0.15,
  className = '',
  style,
}: {
  children: ReactNode
  /** Positive drifts slower than scroll (background feel). */
  speed?: number
  className?: string
  style?: CSSProperties
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [offset, setOffset] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    let frame = 0
    let visible = false

    const compute = () => {
      frame = 0
      const rect = el.getBoundingClientRect()
      const viewportCenter = window.innerHeight / 2
      const elementCenter = rect.top + rect.height / 2
      setOffset((elementCenter - viewportCenter) * -speed)
    }
    const onScroll = () => {
      if (!visible || frame) return
      frame = requestAnimationFrame(compute)
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) compute()
    })
    observer.observe(el)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [speed])

  return (
    <div ref={ref} className={className} style={{ ...style, transform: `translate3d(0, ${offset}px, 0)`, willChange: 'transform' }}>
      {children}
    </div>
  )
}

/** Counts from 0 to `to` when scrolled into view. */
export function CountUp({ to, suffix = '', duration = 1400 }: { to: number; suffix?: string; duration?: number }) {
  const { ref, inView } = useInView<HTMLSpanElement>()
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!inView) return
    if (prefersReducedMotion()) {
      setValue(to)
      return
    }
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setValue(Math.round(to * eased))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, to, duration])

  return (
    <span ref={ref}>
      {value}
      {suffix}
    </span>
  )
}

/**
 * Photo that fades and un-zooms into place when scrolled into view.
 * Wraps in an overflow-hidden frame so nested hover zooms stay clipped.
 */
export function ImageReveal({
  src,
  alt,
  className = '',
  imgClassName = '',
  delay = 0,
  loading = 'lazy',
}: {
  src: string
  alt: string
  className?: string
  imgClassName?: string
  delay?: number
  loading?: 'lazy' | 'eager'
}) {
  const { ref, inView } = useInView<HTMLDivElement>()
  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        className={`h-full w-full object-cover ${imgClassName}`}
        style={{
          opacity: inView ? 1 : 0,
          transform: inView ? 'none' : 'scale(1.08)',
          transition: `opacity 900ms cubic-bezier(0.22,1,0.36,1) ${delay}ms, transform 1100ms cubic-bezier(0.22,1,0.36,1) ${delay}ms`,
        }}
      />
    </div>
  )
}

/** Subtle 3D tilt toward the pointer. Mouse only; no-ops for touch/reduced motion. */
export function TiltCard({ children, className = '', max = 6 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [transform, setTransform] = useState('')

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    setTransform(`perspective(900px) rotateX(${-py * max}deg) rotateY(${px * max}deg) translateY(-4px)`)
  }

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={() => setTransform('')}
      className={className}
      style={{ transform, transition: 'transform 400ms cubic-bezier(0.22,1,0.36,1)' }}
    >
      {children}
    </div>
  )
}
