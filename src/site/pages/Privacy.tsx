import { ShieldCheck } from 'lucide-react'
import { usePageMeta } from '@/lib/seo'
import { BUSINESS } from '@/lib/constants'
import { LEAD_DELIVERY_ENABLED } from '@/lib/config'
import { PageHero } from '../components/PageHero'
import { ContactPanel } from '../components/ContactPanel'
import { Reveal } from '../components/Reveal'

/**
 * Privacy policy describing what this site actually does with personal data.
 *
 * Everything here is derived from the real implementation (the service-request
 * form, the comfort assistant, and the first-party analytics helper) rather
 * than boilerplate. Update it whenever the data flow changes — and have it
 * reviewed by counsel for your jurisdiction before relying on it.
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

export default function Privacy() {
  usePageMeta({
    title: 'Privacy Policy | Clear Comfort Plumbing, Heating & Cooling',
    description:
      'How Clear Comfort Plumbing, Heating & Cooling collects, uses and protects the information you provide through this website.',
    path: '/privacy-policy',
  })

  return (
    <>
      <PageHero
        icon={ShieldCheck}
        eyebrow="Your privacy"
        title="Privacy Policy"
        lead={`How we handle the information you share with us through this website. Last updated ${UPDATED}.`}
      />

      <section className="py-16 sm:py-20">
        <div className="container-site">
          <div className="mx-auto max-w-3xl">
            <Section title="Who we are">
              <p>
                This website is operated by {BUSINESS.name}, a locally owned plumbing and HVAC company serving Holly
                Springs, Apex, Fuquay-Varina and the surrounding Triangle area of North Carolina. You can reach us at{' '}
                <a href={BUSINESS.phoneHref} className="font-semibold text-brand-700 underline underline-offset-2">
                  {BUSINESS.phone}
                </a>{' '}
                or{' '}
                <a href={BUSINESS.emailHref} className="font-semibold text-brand-700 underline underline-offset-2">
                  {BUSINESS.email}
                </a>
                . Our mailing address is {BUSINESS.mailingAddress}.
              </p>
            </Section>

            <Section title="What we collect">
              <p>We only collect information you choose to give us. Specifically:</p>
              <ul className="ml-1 space-y-2">
                <li>
                  <strong className="text-brand-900">Service requests.</strong> When you complete the request form or ask
                  our website assistant to arrange service, we collect your name, phone number, email address, the
                  service you need, whether the property is residential or commercial, your preferred contact time, and
                  any details you type about the problem.
                </li>
                <li>
                  <strong className="text-brand-900">Website usage.</strong> We record basic interaction events — such as
                  which service pages are viewed, when a request form is started or completed, and when the assistant is
                  opened — so we can understand which parts of the site are useful. These events do not include your
                  name, contact details, or the content of anything you type.
                </li>
              </ul>
              <p>
                We do not ask for, and you should not send us, sensitive information such as payment card numbers, bank
                details, Social Security numbers, or health information through this website.
              </p>
            </Section>

            <Section title="How we use it">
              <p>
                We use the information in your service request for one purpose: to contact you about the work you asked
                about, schedule it, and provide the service. We use website usage information in aggregate to improve
                the site.
              </p>
              <p>
                We do not sell your personal information, and we do not share it with third parties for their own
                marketing.
              </p>
            </Section>

            <Section title="Where it goes">
              <p>
                {LEAD_DELIVERY_ENABLED
                  ? 'When you submit a request, it is transmitted over an encrypted connection to the service we use to receive and store enquiries, and delivered to our team.'
                  : 'Online request submission is not currently active on this site. If a request cannot be delivered, we tell you so on screen and ask you to call, text, or email us instead — nothing is quietly discarded.'}
              </p>
              <p>
                Website usage events are stored in your own browser on the device you are using. They are not attached
                to your identity, and clearing your browser data removes them.
              </p>
            </Section>

            <Section title="Cookies and tracking">
              <p>
                This site does not use advertising cookies, third-party tracking pixels, or cross-site trackers. It uses
                your browser’s local storage for the basic usage events described above and to remember your place while
                filling in a form.
              </p>
            </Section>

            <Section title="Embedded map">
              <p>
                Our service-area page embeds a Google map so you can see the area we cover. When that map loads, your
                browser contacts Google directly, and Google may receive your IP address and set its own cookies under
                its terms — the same as visiting Google Maps. We do not receive any of that information, and the map is
                not used to identify you.
              </p>
            </Section>

            <Section title="How long we keep it">
              <p>
                We keep service request details for as long as we need them to serve you and to maintain ordinary
                business records. If you would like us to delete the information you sent us, contact us and we will do
                so, unless we are required to keep it.
              </p>
            </Section>

            <Section title="Your choices">
              <p>
                You can ask us what information we hold about you, ask us to correct it, or ask us to delete it. Contact
                us at{' '}
                <a href={BUSINESS.emailHref} className="font-semibold text-brand-700 underline underline-offset-2">
                  {BUSINESS.email}
                </a>{' '}
                or {BUSINESS.phone} and we will respond.
              </p>
              <p>
                If you would rather not use this website at all, you are always welcome to simply call or text us — no
                form required.
              </p>
            </Section>

            <Section title="Children">
              <p>This website is intended for adults arranging services for a home or business. We do not knowingly collect information from children.</p>
            </Section>

            <Section title="Changes to this policy">
              <p>
                If we change how we handle information, we will update this page and the date shown above. This policy
                was last updated in {UPDATED}.
              </p>
            </Section>
          </div>
        </div>
      </section>

      <ContactPanel title="Questions about your privacy?" />
    </>
  )
}
