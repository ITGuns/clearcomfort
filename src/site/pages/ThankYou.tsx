import { CheckCircle2, Phone } from 'lucide-react'
import { usePageMeta } from '@/lib/seo'
import { BUSINESS } from '@/lib/constants'
import { Button } from '@/components/ui/Button'
import { track } from '@/lib/analytics'
import { PageHero } from '../components/PageHero'
import { Reveal } from '../components/Reveal'

/**
 * Legacy /thank-you URL from the previous site.
 *
 * Some form services redirect here after a submission, and the old site linked
 * it, so it stays a real page rather than a 404. It deliberately does not claim
 * a request was received — it may be reached directly — it simply points at the
 * fastest way to reach the team.
 */
export default function ThankYou() {
  usePageMeta({
    title: 'Thank You | Clear Comfort Plumbing, Heating & Cooling',
    description: 'Thanks for contacting Clear Comfort Plumbing, Heating & Cooling. Call or text (919) 616-4625 to reach us right away.',
    path: '/thank-you',
  })

  return (
    <>
      <PageHero icon={CheckCircle2} eyebrow="Thank you" title="Thanks for reaching out" />
      <section className="py-16 sm:py-20">
        <div className="container-site">
          <Reveal className="mx-auto max-w-xl text-center">
            <p className="text-lg leading-relaxed text-slate-600">
              We appreciate you getting in touch with {BUSINESS.name}. If your issue is urgent, calling or texting is
              always the fastest way to reach our team.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button href={BUSINESS.phoneHref} size="lg" onClick={() => track('phone_click', { where: 'thank_you' })}>
                <Phone className="size-4.5" aria-hidden="true" />
                Call or Text {BUSINESS.phone}
              </Button>
              <Button to="/" variant="outline" size="lg">
                Back to home
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
