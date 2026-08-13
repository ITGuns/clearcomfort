import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Clock3 } from 'lucide-react'
import { POSTS } from '@/lib/content/posts'
import type { PostCategory } from '@/lib/types'
import type { SiteImage } from '@/lib/images'
import { PAGE_IMAGES, SERVICE_IMAGES } from '@/lib/images'
import { usePageMeta } from '@/lib/seo'
import { PageHero } from '../components/PageHero'
import { ContentBlocks } from '../components/ContentBlocks'
import { CtaBanner } from '../components/CtaBanner'
import { Reveal } from '../components/Reveal'
import { ImageReveal } from '../components/motion'

/** Banner photo per topic — heating/cooling, plumbing/water, air quality, seasonal. */
const HERO_IMAGE: Record<PostCategory, SiteImage> = {
  'HVAC Tips': SERVICE_IMAGES['hvac-repair'].banner,
  Maintenance: SERVICE_IMAGES['hvac-repair'].banner,
  'Home Comfort': SERVICE_IMAGES['hvac-repair'].banner,
  'Plumbing Tips': SERVICE_IMAGES.plumbing.banner,
  'Water Quality': SERVICE_IMAGES.plumbing.banner,
  'Indoor Air Quality': PAGE_IMAGES.crawl2,
  'Seasonal Advice': PAGE_IMAGES.home,
}

/** Wide lead photo — the detail counterpart of the banner, so the two never repeat. */
const LEAD_IMAGE: Record<PostCategory, SiteImage> = {
  'HVAC Tips': SERVICE_IMAGES['hvac-repair'].detail,
  Maintenance: SERVICE_IMAGES.hvac.detail,
  'Home Comfort': SERVICE_IMAGES.hvac.detail,
  'Plumbing Tips': SERVICE_IMAGES['plumbing-repair'].detail,
  'Water Quality': SERVICE_IMAGES['water-filtration-services'].detail,
  'Indoor Air Quality': PAGE_IMAGES.crawl3,
  'Seasonal Advice': SERVICE_IMAGES.hvac.detail,
}

export default function PostPage({ slug }: { slug: string }) {
  const post = POSTS.find((p) => p.slug === slug)!
  const related = POSTS.filter((p) => p.slug !== slug && p.category === post.category).slice(0, 3)
  const fallbackRelated = related.length ? related : POSTS.filter((p) => p.slug !== slug).slice(0, 3)
  const lead = LEAD_IMAGE[post.category]

  usePageMeta({
    title: `${post.title} | Clear Comfort Plumbing, Heating & Cooling`,
    description: post.metaDescription,
    path: `/${post.slug}`,
  })

  return (
    <>
      <PageHero
        eyebrow={post.category}
        title={post.title}
        image={HERO_IMAGE[post.category]}
        crumbs={[
          { label: 'Home', to: '/' },
          { label: 'Resources', to: '/blog' },
          { label: post.title, to: `/${post.slug}` },
        ]}
      >
        <span className="inline-flex items-center gap-1.5 text-sm text-brand-100/80">
          <Clock3 className="size-4" aria-hidden="true" /> {post.readingTime} min read · By the Clear Comfort team
        </span>
      </PageHero>

      <article className="pb-16 sm:pb-20">
        <div className="container-site">
          {/* Wide lead photo, lifted into the hero seam */}
          <ImageReveal
            src={lead.src}
            alt={lead.alt}
            className="relative z-10 -mt-10 aspect-[21/9] w-full rounded-3xl border border-white/60 shadow-lift sm:-mt-14 lg:aspect-[24/9]"
          />

          <div className="mx-auto mt-12 max-w-3xl sm:mt-16">
            <Link
              to="/blog"
              className="group mb-8 inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 transition-colors hover:text-flame-600"
            >
              <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" /> All resources
            </Link>
            <div className="[&_h2]:scroll-mt-28 [&_p]:text-[16.5px] [&_p]:leading-[1.85] [&_li]:leading-[1.75]">
              <ContentBlocks sections={post.sections} />
            </div>
          </div>
        </div>
      </article>

      {fallbackRelated.length > 0 && (
        <section className="bg-slate-50/70 py-16" aria-labelledby="related-heading">
          <div className="container-site">
            <Reveal>
              <h2 id="related-heading" className="text-center text-2xl font-extrabold text-brand-900">
                Keep reading
              </h2>
            </Reveal>
            <ul className="mx-auto mt-10 grid max-w-5xl gap-5 md:grid-cols-3">
              {fallbackRelated.map((p, i) => {
                const photo = HERO_IMAGE[p.category]
                return (
                  <Reveal as="li" key={p.slug} delay={i * 70}>
                    <Link
                      to={`/${p.slug}`}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card transition-all hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift"
                    >
                      <div className="zoom-frame relative aspect-[16/9] w-full">
                        <img
                          src={photo.src}
                          alt={photo.alt}
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 size-full object-cover"
                        />
                        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-brand-950/65 via-brand-950/10 to-transparent" />
                        <span className="absolute bottom-3 left-4 text-eyebrow text-[10px] text-white drop-shadow">{p.category}</span>
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <h3 className="flex-1 font-display text-base leading-snug font-extrabold text-brand-900 group-hover:text-brand-700">
                          {p.title}
                        </h3>
                        <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-brand-600 group-hover:text-flame-600">
                          Read <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                )
              })}
            </ul>
          </div>
        </section>
      )}

      <CtaBanner />
    </>
  )
}
