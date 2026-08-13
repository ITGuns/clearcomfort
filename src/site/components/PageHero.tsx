import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Parallax } from './motion'

export interface Crumb {
  label: string
  to: string
}

interface PageHeroProps {
  eyebrow?: string
  title: string
  lead?: string
  icon?: LucideIcon
  /** Optional full-bleed background photograph, rendered under a readability scrim. */
  image?: { src: string; alt: string }
  /** Optional breadcrumb trail rendered above the eyebrow. Last crumb is the current page. */
  crumbs?: Crumb[]
  children?: ReactNode
}

/** Interior page header — brand-gradient banner, optionally over a photograph. */
export function PageHero({ eyebrow, title, lead, icon: Icon, image, crumbs, children }: PageHeroProps) {
  return (
    <section className="relative isolate overflow-hidden bg-brand-950">
      {image && (
        <>
          {/* Photograph drifts slightly slower than the page. */}
          <Parallax speed={0.12} className="pointer-events-none absolute inset-x-0 -top-24 -bottom-24">
            <img
              src={image.src}
              alt={image.alt}
              loading="eager"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </Parallax>
          {/* Readability scrim — heavy behind the copy, lighter over the photo so
              the image still reads. Directional on lg, top-weighted below it. */}
          <div
            aria-hidden="true"
            className="absolute inset-0 lg:hidden"
            style={{
              backgroundImage:
                'linear-gradient(180deg, rgb(22 35 60 / 0.92) 0%, rgb(22 35 60 / 0.85) 60%, rgb(22 35 60 / 0.72) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 hidden lg:block"
            style={{
              backgroundImage:
                'linear-gradient(100deg, rgb(22 35 60 / 0.94) 0%, rgb(22 35 60 / 0.86) 45%, rgb(22 35 60 / 0.60) 72%, rgb(32 54 92 / 0.24) 100%)',
            }}
          />
        </>
      )}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -left-24 size-96 rounded-full bg-brand-600/40 blur-3xl" />
        <div className="absolute -right-24 -bottom-40 size-96 rounded-full bg-sky-500/20 blur-3xl" />
        <img src="/brand/logo-mark.png" alt="" className="absolute -right-8 -bottom-16 w-56 opacity-[0.07]" />
      </div>
      <div className={`container-site relative ${image ? 'py-20 sm:py-28' : 'py-16 sm:py-20'}`}>
        <div className="max-w-3xl">
          {crumbs && crumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="mb-5 animate-fade-up">
              <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-brand-100/70">
                {crumbs.map((crumb, i) => (
                  <li key={`${crumb.to}-${i}`} className="flex items-center gap-2">
                    {i > 0 && (
                      <span aria-hidden="true" className="text-brand-100/40">
                        /
                      </span>
                    )}
                    <Link
                      to={crumb.to}
                      aria-current={i === crumbs.length - 1 ? 'page' : undefined}
                      className="rounded transition-colors duration-200 hover:text-white focus-visible:text-white"
                    >
                      {crumb.label}
                    </Link>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          {Icon && (
            <span className="mb-5 inline-flex size-13 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-sky-300 backdrop-blur-sm animate-fade-up">
              <Icon className="size-6.5" aria-hidden="true" />
            </span>
          )}
          {eyebrow && (
            <p className="text-eyebrow mb-3 text-sky-300 animate-fade-up">{eyebrow}</p>
          )}
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl animate-fade-up" style={{ animationDelay: '60ms' }}>
            {title}
          </h1>
          {lead && (
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-brand-100/85 sm:text-lg animate-fade-up" style={{ animationDelay: '130ms' }}>
              {lead}
            </p>
          )}
          {children && <div className="mt-7 animate-fade-up" style={{ animationDelay: '200ms' }}>{children}</div>}
        </div>
      </div>
    </section>
  )
}
