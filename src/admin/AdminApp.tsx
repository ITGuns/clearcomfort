import { useEffect, useState } from 'react'
import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import {
  BarChart3,
  CalendarClock,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MessagesSquare,
  Settings as SettingsIcon,
  Star,
  Target,
  Users,
  X,
  Zap,
} from 'lucide-react'
import { BUSINESS } from '@/lib/constants'
import { sendPasswordReset, signIn, signOut, useAuth } from './auth'
import { isSupabaseConfigured } from '@/lib/supabase'
import { resetCache } from '@/lib/store/db'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Field'
import Overview from './pages/Overview'
import Leads from './pages/Leads'
import Opportunities from './pages/Opportunities'
import Conversations from './pages/Conversations'
import Appointments from './pages/Appointments'
import ReviewsAdmin from './pages/ReviewsAdmin'
import Automations from './pages/Automations'
import ContentAdmin from './pages/ContentAdmin'
import Analytics from './pages/Analytics'
import SettingsPage from './pages/SettingsPage'

const NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/leads', label: 'Leads', icon: Users },
  { to: '/admin/opportunities', label: 'Opportunities', icon: Target },
  { to: '/admin/conversations', label: 'Conversations', icon: MessagesSquare },
  { to: '/admin/appointments', label: 'Appointments', icon: CalendarClock },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
  { to: '/admin/automations', label: 'Automation', icon: Zap },
  { to: '/admin/content', label: 'Content', icon: FileText },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: SettingsIcon },
]

/** Shared chrome for the signed-out states. */
function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 p-4">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -left-24 size-[30rem] rounded-full bg-brand-600/35 blur-3xl motion-safe:animate-drift" />
        <div className="absolute right-[-10%] bottom-[-20%] size-[26rem] rounded-full bg-sky-500/25 blur-3xl" />
      </div>
      <div className="relative w-full max-w-sm rounded-3xl border border-white/60 bg-white/95 p-8 shadow-lift backdrop-blur-xl animate-fade-up">
        <img src="/brand/logo.svg" alt={`${BUSINESS.name} logo`} className="mx-auto h-16 w-auto" />
        {children}
      </div>
    </div>
  )
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setNotice('')
    const { error: err } = await signIn(email, password)
    setBusy(false)
    if (err) setError(err)
  }

  async function handleReset() {
    if (!email.trim()) return setError('Enter your email address first, then choose “Forgot password”.')
    setBusy(true)
    const { error: err } = await sendPasswordReset(email)
    setBusy(false)
    if (err) setError(err)
    else setNotice('If that address has an account, a reset link is on its way.')
  }

  return (
    <AuthShell>
      <h1 className="mt-5 text-center font-display text-xl font-extrabold text-brand-950">Staff Dashboard</h1>
      <p className="mt-1 text-center text-sm text-slate-500">Lead management for {BUSINESS.shortName}</p>

      {!isSupabaseConfigured ? (
        <p className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
          This build has no Supabase connection, so there is nothing to sign in to. Set{' '}
          <code className="font-mono">VITE_SUPABASE_URL</code> and <code className="font-mono">VITE_SUPABASE_ANON_KEY</code>.
        </p>
      ) : (
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError('')
            }}
          />
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setError('')
            }}
            error={error}
            hint={notice || undefined}
          />
          <Button type="submit" variant="secondary" className="w-full" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </Button>
          <button
            type="button"
            onClick={handleReset}
            disabled={busy}
            className="w-full text-center text-xs font-semibold text-slate-500 transition-colors hover:text-brand-700"
          >
            Forgot password?
          </button>
        </form>
      )}
    </AuthShell>
  )
}

/** Signed in with a valid account that simply isn't on the staff roster. */
function NotStaff({ email }: { email: string }) {
  return (
    <AuthShell>
      <h1 className="mt-5 text-center font-display text-xl font-extrabold text-brand-950">No dashboard access</h1>
      <p className="mt-3 text-center text-sm leading-relaxed text-slate-600">
        You’re signed in as <strong className="text-brand-800">{email}</strong>, but this account isn’t on the Clear
        Comfort staff list, so no customer data is available to it.
      </p>
      <p className="mt-3 text-center text-xs leading-relaxed text-slate-500">
        Ask an administrator to add you, then sign in again.
      </p>
      <Button variant="outline" className="mt-6 w-full" onClick={() => void signOut()}>
        Sign out
      </Button>
    </AuthShell>
  )
}

export default function AdminApp() {
  const auth = useAuth()
  const [mobileNav, setMobileNav] = useState(false)

  // Clear cached rows whenever the signed-in identity changes, so one user's
  // data can never flash up for the next.
  useEffect(() => {
    if (auth.status !== 'signed-in') resetCache()
  }, [auth.status])

  if (auth.status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100/70 text-sm text-slate-500">
        Checking your session…
      </div>
    )
  }
  if (auth.status === 'signed-out') return <Login />
  if (auth.status === 'not-staff') return <NotStaff email={auth.email} />

  return (
    <div className="relative flex min-h-screen bg-slate-100/70">
      {/* Ambient brand wash behind the floating panels */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0">
        <div className="absolute -top-40 -left-32 size-[36rem] rounded-full bg-brand-200/35 blur-3xl" />
        <div className="absolute right-[-12%] bottom-[-20%] size-[32rem] rounded-full bg-sky-200/30 blur-3xl" />
      </div>

      {/* Sidebar — a floating rounded panel, matching the site's nav pill */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[17rem] flex-col p-3 transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileNav ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Dashboard navigation"
      >
        <div className="flex min-h-0 flex-1 flex-col rounded-3xl border border-white/70 bg-white/85 shadow-lift backdrop-blur-xl">
          <div className="flex items-center justify-between px-5 py-4">
            <img src="/brand/logo.svg" alt={`${BUSINESS.name} logo`} className="h-10 w-auto" />
            <button
              type="button"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 lg:hidden"
              onClick={() => setMobileNav(false)}
              aria-label="Close navigation"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 pb-2">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileNav(false)}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-brand-600 to-brand-700 text-white shadow-glow'
                      : 'text-slate-600 hover:translate-x-0.5 hover:bg-white hover:text-brand-800 hover:shadow-card'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      className={`size-4.5 transition-transform duration-200 ${isActive ? '' : 'group-hover:scale-110'}`}
                      aria-hidden="true"
                    />
                    {item.label}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute right-3 size-1.5 rounded-full bg-white/70"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="border-t border-slate-100 p-3">
            <button
              type="button"
              onClick={() => void signOut()}
              className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-slate-500 transition-colors hover:bg-flame-50 hover:text-flame-700"
            >
              <LogOut className="size-4.5" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      </aside>
      {mobileNav && (
        <div
          className="fixed inset-0 z-30 bg-brand-950/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileNav(false)}
          aria-hidden="true"
        />
      )}

      {/* Main */}
      <div className="relative flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 px-3 pt-3 lg:px-6 lg:pt-4">
          <div className="flex items-center gap-3 rounded-full border border-white/70 bg-white/85 px-4 py-2.5 shadow-card backdrop-blur-xl">
            <button
              type="button"
              className="rounded-full p-2 text-slate-500 transition-colors hover:bg-slate-100 lg:hidden"
              onClick={() => setMobileNav(true)}
              aria-label="Open navigation"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
            <p className="truncate text-sm font-semibold text-slate-500">
              {BUSINESS.shortName} <span className="text-slate-300">/</span>{' '}
              <span className="text-brand-800">Staff Dashboard</span>
            </p>
          </div>
        </header>
        <main className="min-w-0 flex-1 px-4 py-6 lg:px-6">
          <Routes>
            <Route index element={<Overview />} />
            <Route path="leads" element={<Leads />} />
            <Route path="opportunities" element={<Opportunities />} />
            <Route path="conversations" element={<Conversations />} />
            <Route path="appointments" element={<Appointments />} />
            <Route path="reviews" element={<ReviewsAdmin />} />
            <Route path="automations" element={<Automations />} />
            <Route path="content" element={<ContentAdmin />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
