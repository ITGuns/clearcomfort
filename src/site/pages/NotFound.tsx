import { Compass } from 'lucide-react'
import { usePageMeta } from '@/lib/seo'
import { Button } from '@/components/ui/Button'
import { BUSINESS } from '@/lib/constants'

export default function NotFound() {
  usePageMeta({
    title: 'Page Not Found | Clear Comfort Plumbing, Heating & Cooling',
    description: 'The page you were looking for could not be found.',
    path: '/404',
  })

  return (
    <section className="flex min-h-[60vh] items-center py-20">
      <div className="container-site text-center">
        <span className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <Compass className="size-8" aria-hidden="true" />
        </span>
        <p className="text-eyebrow text-sky-600">404 — page not found</p>
        <h1 className="mt-3 text-3xl font-extrabold text-brand-900 sm:text-4xl">Looks like this page sprang a leak</h1>
        <p className="mx-auto mt-4 max-w-md text-slate-500">
          The page you’re after doesn’t exist or has moved. Head back home, or reach us directly — we’re happy to point
          you the right way.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button to="/">Back to home</Button>
          <Button href={BUSINESS.phoneHref} variant="outline">
            Call {BUSINESS.phone}
          </Button>
        </div>
      </div>
    </section>
  )
}
