import { CalendarCheck, MessageCircle, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BUSINESS } from '@/lib/constants'
import { track } from '@/lib/analytics'

/** Persistent bottom action bar — mobile only. */
export function MobileCtaBar() {
  return (
    <nav
      aria-label="Quick actions"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <div className="grid grid-cols-3">
        <a
          href={BUSINESS.phoneHref}
          className="flex flex-col items-center gap-1 py-2.5 text-brand-700"
          onClick={() => track('phone_click', { where: 'mobile_bar' })}
        >
          <Phone className="size-5" aria-hidden="true" />
          <span className="text-[11px] font-bold">Call</span>
        </a>
        <Link
          to="/contact-us"
          className="flex flex-col items-center gap-1 py-2.5 text-flame-600"
          onClick={() => track('booking_started', { where: 'mobile_bar' })}
        >
          <CalendarCheck className="size-5" aria-hidden="true" />
          <span className="text-[11px] font-bold">Schedule</span>
        </Link>
        <button
          type="button"
          className="flex flex-col items-center gap-1 py-2.5 text-brand-700"
          onClick={() => {
            // The assistant records `chat_opened` itself when it opens — tracking
            // it here too would double-count every mobile open in the funnel.
            window.dispatchEvent(new CustomEvent('cc:open-assistant'))
          }}
        >
          <MessageCircle className="size-5" aria-hidden="true" />
          <span className="text-[11px] font-bold">Chat</span>
        </button>
      </div>
    </nav>
  )
}
