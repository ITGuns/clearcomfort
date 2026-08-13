import { FileText } from 'lucide-react'
import { usePageMeta } from '@/lib/seo'
import { BUSINESS } from '@/lib/constants'
import { PageHero } from '../components/PageHero'
import { ContactPanel } from '../components/ContactPanel'
import { Reveal } from '../components/Reveal'

/**
 * Website terms of use.
 *
 * Deliberately narrow: it covers using THIS WEBSITE, and is careful to say that
 * nothing here creates a service contract or a binding quote. Terms for the
 * actual service work belong in the estimate/invoice the customer signs.
 *
 * HAVE COUNSEL REVIEW THIS BEFORE PUBLISHING — it is a reasonable starting
 * draft, not legal advice, and it has not been reviewed by an attorney.
 */

const UPDATED = 'February 2026'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Reveal>
      <section className="mt-10 first:mt-0">
        <h2 className="text-xl font-extrabold tracking-tight text-brand-900 sm:text-2xl">{title}</h2>
        <div className="mt-3 space-y-3 leading-relaxed text-slate-600">{children}</div>
      </section>
    </Reveal>
  )
}

export default function Terms() {
  usePageMeta({
    title: 'Terms & Conditions | Clear Comfort Plumbing, Heating & Cooling',
    description:
      'The terms that apply when you use the Clear Comfort Plumbing, Heating & Cooling website and submit a service request.',
    path: '/terms---conditions',
  })

  return (
    <>
      <PageHero
        icon={FileText}
        eyebrow="Legal"
        title="Terms & Conditions"
        lead={`The terms that apply when you use this website. Last updated ${UPDATED}.`}
      />

      <section className="py-16 sm:py-20">
        <div className="container-site">
          <div className="mx-auto max-w-3xl">
            <Section title="About these terms">
              <p>
                This website is operated by {BUSINESS.name} (“we”, “us”). By using the site you agree to these terms. If
                you do not agree with them, please just contact us directly at{' '}
                <a href={BUSINESS.phoneHref} className="font-semibold text-brand-700 underline underline-offset-2">
                  {BUSINESS.phone}
                </a>{' '}
                instead of using the site.
              </p>
            </Section>

            <Section title="Requesting service">
              <p>
                Submitting a request through this website, or through the website assistant, is a request for contact —
                it is not a booking, and it does not create a service agreement. A visit is only scheduled once we have
                spoken with you and confirmed it.
              </p>
              <p>
                Please give us accurate contact details and an honest description of the problem. It helps us arrive
                prepared and quote fairly.
              </p>
            </Section>

            <Section title="Estimates and pricing">
              <p>
                Nothing on this website is a quote or a binding price. Costs depend on the specific equipment, the
                condition of the system, parts, and the work actually required. We provide a cost estimate before work
                begins, and the terms of the work itself are set out in that estimate and the invoice — not on this page.
              </p>
            </Section>

            <Section title="Information on this site">
              <p>
                The guidance, articles and FAQ answers on this site are general information for homeowners and business
                owners. They are not a diagnosis of your particular system, and they are not a substitute for having a
                qualified technician inspect it.
              </p>
              <p>
                Please do not attempt repairs that involve gas, refrigerant, electrical work, or anything you are not
                confident and qualified to do. If you smell gas or suspect a gas leak, leave the building and call your
                gas utility’s emergency line first.
              </p>
            </Section>

            <Section title="The website assistant">
              <p>
                The assistant on this site is an automated guide. It answers common questions and can pass a service
                request to our team. It does not diagnose faults, confirm availability, or quote prices, and it can be
                wrong. For anything that matters, speak with a person on our team.
              </p>
            </Section>

            <Section title="Availability">
              <p>
                We work to keep the site available and accurate, but we do not guarantee that it will always be
                available, error-free, or up to date. We may change or remove content at any time.
              </p>
              <p>
                If a request submitted through the site fails to reach us for any reason, the site will tell you so —
                but the reliable way to reach us is always to call or text {BUSINESS.phone}.
              </p>
            </Section>

            <Section title="Our content">
              <p>
                The Clear Comfort name, logo, text and images on this site belong to us or are used with permission, and
                may not be copied or reused without our written consent.
              </p>
            </Section>

            <Section title="Governing law">
              <p>These terms are governed by the laws of the State of North Carolina.</p>
            </Section>

            <Section title="Contact">
              <p>
                Questions about these terms? Email{' '}
                <a href={BUSINESS.emailHref} className="font-semibold text-brand-700 underline underline-offset-2">
                  {BUSINESS.email}
                </a>{' '}
                or call {BUSINESS.phone}. Our mailing address is {BUSINESS.mailingAddress}.
              </p>
            </Section>
          </div>
        </div>
      </section>

      <ContactPanel title="Questions before you book?" />
    </>
  )
}
