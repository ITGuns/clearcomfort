import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Clock3, Search } from 'lucide-react'
import { POSTS } from '@/lib/content/posts'
import type { PostCategory } from '@/lib/types'
import type { SiteImage } from '@/lib/images'
import { PAGE_IMAGES, SERVICE_IMAGES } from '@/lib/images'
import { usePageMeta } from '@/lib/seo'
import { PageHero } from '../components/PageHero'
import { ContactPanel } from '../components/ContactPanel'
import { Reveal } from '../components/Reveal'

const CATEGORIES = [...new Set(POSTS.map((p) => p.category))] as PostCategory[]

/** Topic-matched photo for the featured card. */
const CATEGORY_IMAGE: Record<PostCategory, SiteImage> = {
  'HVAC Tips': SERVICE_IMAGES['hvac-repair'].banner,
  'Plumbing Tips': SERVICE_IMAGES.plumbing.banner,
  'Home Comfort': PAGE_IMAGES.home,
  Maintenance: SERVICE_IMAGES.hvac.detail,
  'Seasonal Advice': PAGE_IMAGES.home,
  'Indoor Air Quality': PAGE_IMAGES.crawl2,
  'Water Quality': SERVICE_IMAGES['water-filtration-services'].banner,
}

/** Deterministic photo rotation for the article grid — stable per post, not per filter. */
const CARD_IMAGES: SiteImage[] = [
  SERVICE_IMAGES['hvac-repair'].banner,
  SERVICE_IMAGES.plumbing.banner,
  PAGE_IMAGES.crawl2,
  SERVICE_IMAGES['water-heater-repair'].banner,
  SERVICE_IMAGES['water-filtration-services'].detail,
  SERVICE_IMAGES.hvac.detail,
  SERVICE_IMAGES['plumbing-repair'].banner,
  PAGE_IMAGES.crawl3,
]

const POST_ORDER = new Map(POSTS.map((p, i) => [p.slug, i]))

function cardImage(slug: string): SiteImage {
  return CARD_IMAGES[(POST_ORDER.get(slug) ?? 0) % CARD_IMAGES.length]
}

export default function Blog() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<PostCategory | 'All'>('All')

  usePageMeta({
    title: 'Resources & Blog | Clear Comfort Plumbing, Heating & Cooling',
    description:
      'Helpful HVAC and plumbing tips, seasonal advice and maintenance guides from the Clear Comfort team, serving Holly Springs, Apex and Fuquay-Varina, NC.',
    path: '/blog',
  })

  const [featured, ...rest] = POSTS
  const filtered = useMemo(() => {
    let list = query || category !== 'All' ? POSTS : rest
    if (category !== 'All') list = list.filter((p) => p.category === category)
    const q = query.trim().toLowerCase()
    if (q) list = list.filter((p) => p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q))
    return list
  }, [query, category, rest])

  const showFeatured = !query && category === 'All'
  const featuredImage = CATEGORY_IMAGE[featured.category]

  return (
    <>
      <PageHero
        icon={BookOpen}
        eyebrow="Resource center"
        title="Advice for a comfortable home"
        lead="Helpful tips, seasonal advice and plain-English guides from our technicians — for homeowners across the Holly Springs, Apex, and Fuquay-Varina communities."
        image={PAGE_IMAGES.blog}
      />

      <section className="py-16 sm:py-20">
        <div className="container-site">
          {/* Filters */}
          <div className="mb-10 flex flex-col items-center gap-4">
            <div className="relative w-full max-w-xl">
              <Search className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles…"
                aria-label="Search articles"
                className="w-full rounded-full border border-slate-300 bg-white py-3 pr-4 pl-11 text-sm shadow-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Filter by category">
              {(['All', ...CATEGORIES] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  aria-pressed={category === c}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    category === c ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-brand-50 hover:text-brand-700'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Featured */}
          {showFeatured && (
            <Reveal className="mb-12">
              <Link
                to={`/${featured.slug}`}
                className="group grid overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-card transition-shadow hover:shadow-lift lg:grid-cols-2"
              >
                <div className="zoom-frame relative aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-80">
                  <img
                    src={featuredImage.src}
                    alt={featuredImage.alt}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 size-full object-cover"
                  />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-tr from-brand-950/70 via-brand-950/25 to-transparent" />
                  <span className="absolute top-5 left-5 rounded-full bg-flame-500 px-3 py-1 text-xs font-bold text-white shadow-sm">
                    Featured
                  </span>
                  <span className="absolute bottom-5 left-5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-brand-800 backdrop-blur-sm">
                    <Clock3 className="size-3.5" aria-hidden="true" /> {featured.readingTime} min read
                  </span>
                </div>
                <div className="flex flex-col justify-center p-8 lg:p-10">
                  <span className="text-eyebrow text-[11px] text-sky-600">{featured.category}</span>
                  <h2 className="mt-3 text-2xl leading-tight font-extrabold text-brand-900 group-hover:text-brand-700 sm:text-3xl">
                    {featured.title}
                  </h2>
                  <p className="mt-3 leading-relaxed text-slate-500">{featured.excerpt}</p>
                  <span className="mt-5 flex items-center gap-4 text-xs font-semibold text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="size-3.5" aria-hidden="true" /> {featured.readingTime} min read
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-brand-600 group-hover:text-flame-600">
                      Read article <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </span>
                </div>
              </Link>
            </Reveal>
          )}

          {/* Grid */}
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((post, i) => {
              const photo = cardImage(post.slug)
              return (
                <Reveal as="li" key={post.slug} delay={Math.min(i * 60, 300)}>
                  <Link
                    to={`/${post.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card transition-all hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift"
                  >
                    <div className="zoom-frame relative aspect-[16/10] w-full">
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 size-full object-cover"
                      />
                      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-brand-950/65 via-brand-950/10 to-transparent" />
                      <span className="absolute bottom-3 left-4 text-eyebrow text-[10px] text-white drop-shadow">{post.category}</span>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="font-display text-lg leading-snug font-extrabold text-brand-900 group-hover:text-brand-700">
                        {post.title}
                      </h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500">{post.excerpt.slice(0, 150)}…</p>
                      <span className="mt-4 flex items-center justify-between text-xs font-semibold text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock3 className="size-3.5" aria-hidden="true" /> {post.readingTime} min read
                        </span>
                        <ArrowRight className="size-4 text-brand-500 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              )
            })}
          </ul>
          {filtered.length === 0 && (
            <p className="rounded-xl border border-dashed border-slate-300 px-6 py-12 text-center text-sm text-slate-500">
              No articles match your search.
            </p>
          )}
        </div>
      </section>

      <ContactPanel title="Rather talk to a person?" />
    </>
  )
}
