import { useState } from 'react'
import { AtSign, Building2, KeyRound, ShieldAlert, Star, TriangleAlert, UserRound } from 'lucide-react'
import { BUSINESS } from '@/lib/constants'
import { db, useConfig } from '@/lib/store/db'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Field'
import { useToast } from '@/components/ui/Toast'
import { Card, PageHeader } from '../components'
import { changeDisplayName, changeEmail, changePassword, useAuth } from '../auth'

/* ---------- Section building blocks ---------- */

function SectionTitle({ children }: { children: string }) {
  return <h2 className="mb-3 text-xs font-bold tracking-wide text-slate-400 uppercase">{children}</h2>
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-bold tracking-wide text-slate-400 uppercase">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold text-slate-700">{value}</dd>
    </div>
  )
}

/* ---------- Account management ---------- */

/**
 * Sign-in email, display name and password for the signed-in staff member.
 *
 * All three go through the real database, and both the email and password
 * change re-check the current password first — so an unattended signed-in
 * machine can't be used to take the account over.
 *
 * Neither sends email. Confirmation links needed SMTP this project does not
 * have, so they simply never arrived ("email rate limit exceeded") and the card
 * looked broken. The email change is therefore instant, and the new address is
 * typed twice to catch the typos a confirmation link would otherwise have
 * caught. See supabase/migrations/0004_instant_email_change.sql.
 */
function AccountSettings() {
  const auth = useAuth()
  const toast = useToast()

  const [name, setName] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [emailConfirm, setEmailConfirm] = useState('')
  const [emailPassword, setEmailPassword] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState<string | null>(null)

  const profile = auth.status === 'signed-in' ? auth.profile : null
  const nameValue = name ?? profile?.fullName ?? ''

  async function saveName() {
    setBusy('name')
    const { error } = await changeDisplayName(nameValue)
    setBusy(null)
    if (error) return setErrors({ name: error })
    setErrors({})
    toast('Display name updated.')
  }

  async function saveEmail() {
    const next = email.trim()
    // No confirmation link protects against typos any more, so the address is
    // asked for twice — the same job, done before the change instead of after.
    if (next.toLowerCase() !== emailConfirm.trim().toLowerCase()) {
      return setErrors({ emailConfirm: 'The two addresses do not match.' })
    }
    setBusy('email')
    const { error } = await changeEmail(next, emailPassword)
    setBusy(null)
    if (error) {
      setErrors({ email: error })
      return toast(error, 'warning')
    }
    setErrors({})
    setEmail('')
    setEmailConfirm('')
    setEmailPassword('')
    toast(`Sign-in email changed to ${next}. Use it from your next sign-in.`)
  }

  async function savePassword() {
    if (newPassword !== confirmPassword) return setErrors({ confirmPassword: 'The two new passwords do not match.' })
    setBusy('password')
    const { error } = await changePassword(currentPassword, newPassword)
    setBusy(null)
    // A password that silently fails to change is dangerous: you believe the
    // old one is dead and it isn't. So a failure gets a toast as well as the
    // inline message, which is easy to miss further down the page.
    if (error) {
      setErrors({ currentPassword: error })
      return toast(error, 'warning')
    }
    setErrors({})
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    toast('Password changed, and every other signed-in device was signed out.')
  }

  if (!profile) {
    return (
      <Card>
        <p className="text-sm text-slate-500">Sign in to manage your account.</p>
      </Card>
    )
  }

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="flex flex-col gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <UserRound className="size-4.5" aria-hidden="true" />
          </span>
          <h3 className="font-display text-sm font-extrabold text-brand-950">Display name</h3>
        </div>
        {/* Claimed it appeared "next to anything you action" — there is no
            roster page, and lead assignment uses the fixed TEAM list in
            constants.ts, so the name is currently stored and nothing more. */}
        <p className="text-xs leading-relaxed text-slate-500">
          Your name on the staff record in the database. Nothing in the dashboard displays it yet.
        </p>
        <Input label="Name" value={nameValue} onChange={(e) => setName(e.target.value)} error={errors.name} />
        <div className="mt-auto flex justify-end">
          <Button
            size="sm"
            variant="outline"
            onClick={saveName}
            disabled={busy !== null || nameValue.trim() === (profile.fullName ?? '').trim()}
          >
            {busy === 'name' ? 'Saving…' : 'Save name'}
          </Button>
        </div>
      </Card>

      <Card className="flex flex-col gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <AtSign className="size-4.5" aria-hidden="true" />
          </span>
          <h3 className="font-display text-sm font-extrabold text-brand-950">Sign-in email</h3>
        </div>
        <p className="text-xs leading-relaxed text-slate-500">
          Currently <strong className="text-brand-800">{profile.email}</strong>. The change takes effect immediately —
          no confirmation email — and the new address becomes your only sign-in, so type it carefully.
        </p>
        {/*
          autoComplete is off on these fields on purpose. Marking them "email" and
          "current-password" told the browser this was a sign-in form, so it
          filled in the saved address and password — which meant "New email"
          arrived pre-filled with the address you already have, and the password
          box showed whatever the browser had saved, stale after a change. It
          also quietly defeated the point of the box: it exists to prove someone
          who knows the password is present right now.
        */}
        <Input
          label="New email"
          type="email"
          autoComplete="off"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <Input
          label="Confirm new email"
          type="email"
          autoComplete="off"
          placeholder="you@example.com"
          value={emailConfirm}
          onChange={(e) => setEmailConfirm(e.target.value)}
          error={errors.emailConfirm}
        />
        <Input
          label="Current password"
          type="password"
          autoComplete="off"
          hint="Confirms it's you. Never pre-filled."
          value={emailPassword}
          onChange={(e) => setEmailPassword(e.target.value)}
        />
        <div className="mt-auto flex justify-end">
          <Button
            size="sm"
            variant="outline"
            onClick={saveEmail}
            disabled={busy !== null || !email.trim() || !emailConfirm.trim() || !emailPassword}
          >
            {busy === 'email' ? 'Changing…' : 'Change email'}
          </Button>
        </div>
      </Card>

      <Card className="flex flex-col gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <KeyRound className="size-4.5" aria-hidden="true" />
          </span>
          <h3 className="font-display text-sm font-extrabold text-brand-950">Password</h3>
        </div>
        <p className="text-xs leading-relaxed text-slate-500">
          At least 8 characters. Stored only as a hash, so nobody — including us — can read it back.
        </p>
        <Input
          label="Current password"
          type="password"
          autoComplete="off"
          hint="Confirms it's you. Never pre-filled."
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          error={errors.currentPassword}
        />
        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
        <Input
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={errors.confirmPassword}
        />
        <div className="mt-auto flex justify-end">
          <Button
            size="sm"
            variant="outline"
            onClick={savePassword}
            disabled={busy !== null || !currentPassword || !newPassword || !confirmPassword}
          >
            {busy === 'password' ? 'Updating…' : 'Change password'}
          </Button>
        </div>
      </Card>
    </div>
  )
}

/* ---------- Page ---------- */

export default function SettingsPage() {
  const toast = useToast()
  const storedReviewUrl = useConfig<string>('googleReviewUrl', BUSINESS.googleReviewUrl)
  const [reviewDraft, setReviewDraft] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const reviewValue = reviewDraft ?? storedReviewUrl
  const reviewDirty = reviewDraft !== null && reviewDraft.trim() !== storedReviewUrl

  function saveReviewUrl() {
    db.setConfig('googleReviewUrl', reviewValue.trim())
    setReviewDraft(null)
    toast('Review destination URL saved. The Reviews page will use this link for new requests.', 'info')
  }

  const remote = db.isRemote

  function resetDemoData() {
    const ok = window.confirm(
      'Reset all dashboard data? This clears every lead, opportunity, conversation, appointment, and review request stored in this browser and restores the demo seed. It also resets the review URL saved on this page to its default.',
    )
    if (!ok) return
    db.reset()
    toast('Demo data restored')
  }

  async function clearAllData() {
    // Spelled out because this is now genuinely destructive and shared. It used
    // to be a no-op against Postgres that still reported success.
    const ok = window.confirm(
      remote
        ? 'Delete ALL customer data?\n\nThis permanently deletes every lead, opportunity, conversation, appointment, review request and content item from the database — for every staff member, on every device, not just this browser.\n\nThere is no undo and no backup.'
        : 'Start empty? This deletes every lead, opportunity, conversation, appointment and review request in this browser plus the analytics event log, and does NOT restore the demo seed. The content registry and the review URL saved on this page are kept.',
    )
    if (!ok) return

    if (!remote) {
      db.clear()
      toast('All data cleared — the dashboard is now empty.', 'info')
      return
    }

    setBusy('clear')
    const { error } = await db.clearRemote()
    setBusy(null)
    if (error) return toast(`Nothing was deleted — ${error}`, 'warning')
    toast('All records deleted from the database.', 'info')
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description="Your account, business identity, and data controls."
      />

      <div className="space-y-8">
        {/* 1 — Business profile */}
        <section>
          <SectionTitle>Business profile</SectionTitle>
          <Card>
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Building2 className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <dl className="grid gap-4 sm:grid-cols-2">
                  <ProfileRow label="Business name" value={BUSINESS.name} />
                  <ProfileRow label="Phone" value={BUSINESS.phone} />
                  <ProfileRow label="Email" value={BUSINESS.email} />
                  <ProfileRow label="Mailing address" value={BUSINESS.mailingAddress} />
                </dl>
                <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-500">
                  Business identity lives in <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px] text-slate-600">src/lib/constants.ts</code> so
                  the whole site stays consistent. Edit it there to update the header, footer, contact pages, and this dashboard at once.
                </p>
              </div>
            </div>
          </Card>
        </section>

        {/* 2 — Your account */}
        <section>
          <SectionTitle>Your account</SectionTitle>
          <AccountSettings />
        </section>

        {/* 3 — Review destination */}
        <section>
          <SectionTitle>Review destination</SectionTitle>
          <Card className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <Star className="size-4.5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-sm font-extrabold text-brand-950">Google review URL</h3>
            </div>
            {/* Was "the link customers are sent to when a review request goes
                out". Nothing sends review requests, and the public site's review
                links come from BUSINESS.googleReviewUrl in constants.ts, not from
                here — so this described a delivery path that does not exist. */}
            <p className="text-xs leading-relaxed text-slate-500">
              Where the Reviews page points you when you ask a customer for a review — copy it into a text or email
              yourself. Nothing is sent automatically. Saved on this device only, and the review links on the public
              website are set in the site’s code, not here.
            </p>
            <Input
              label="Review destination URL"
              type="url"
              placeholder="https://g.page/r/…"
              value={reviewValue}
              onChange={(e) => setReviewDraft(e.target.value)}
            />
            <div className="flex items-center justify-end">
              <Button size="sm" variant="outline" onClick={saveReviewUrl} disabled={!reviewDirty}>
                Save
              </Button>
            </div>
          </Card>
        </section>

        {/* 4 — Danger zone */}
        <section>
          <SectionTitle>Danger zone</SectionTitle>
          <Card className="border-flame-200">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-flame-50 text-flame-600">
                <TriangleAlert className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="font-display text-sm font-extrabold text-brand-950">Dashboard data</h3>
                <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-500">
                  {remote ? (
                    <>
                      Leads, opportunities, conversations, appointments, review requests and content live in the
                      Supabase database — <strong className="text-flame-700">shared by every staff member</strong>, not
                      stored in this browser. Deleting here removes them for everyone, permanently, with no backup.
                    </>
                  ) : (
                    <>
                      This build has no database connected, so dashboard data lives in this browser’s localStorage and
                      nothing on a server is affected.
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className={`mt-5 grid gap-3 ${remote ? '' : 'sm:grid-cols-2'}`}>
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white/70 p-4">
                <div>
                  <h4 className="font-display text-sm font-bold text-brand-950">
                    {remote ? 'Delete everything' : 'Start empty'}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {remote
                      ? 'Permanently deletes every lead, opportunity, conversation, appointment, review request and content item from the database, for all staff. Use this only to clear test records before going live — once real customer enquiries arrive there is no way to get them back.'
                      : 'Empties leads, opportunities, conversations, appointments, review requests and the analytics event log — no demo records come back. The content registry and the review URL saved above are kept.'}
                  </p>
                </div>
                <Button size="sm" variant="primary" onClick={clearAllData} disabled={busy !== null}>
                  {busy === 'clear' ? 'Deleting…' : remote ? 'Delete all records' : 'Clear all data'}
                </Button>
              </div>

              {/* Restoring a demo seed only makes sense against browser storage.
                  Against the real database it did nothing at all, while still
                  reporting "Demo data restored". */}
              {!remote && (
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white/70 p-4">
                  <div>
                    <h4 className="font-display text-sm font-bold text-brand-950">Restore the samples</h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      Wipes current data and puts the original demo records back, so the dashboard is populated for a walkthrough. This one also
                      erases the integration values and review URL saved above — they return to their defaults.
                    </p>
                  </div>
                  <Button size="sm" variant="outline" onClick={resetDemoData}>
                    Reset demo data
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </section>

        {/* 5 — Security notes */}
        <section>
          <SectionTitle>Security notes</SectionTitle>
          <Card>
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <ShieldAlert className="size-5" aria-hidden="true" />
              </span>
              {/* These notes described the pre-Supabase prototype and were left
                  claiming the login was a bypassable demo gate long after real
                  auth landed — which would push an owner into "fixing" security
                  that already exists, or distrusting a dashboard that is sound. */}
              <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-600">
                <li>
                  Sign-in is real: Supabase Auth, plus a check that your account is on the staff roster. Creating an
                  account is not enough to see anything.
                </li>
                <li>
                  Every table enforces that check in the database itself, so records cannot be read or written by
                  anyone who is not staff — not by editing the page, and not by calling the API directly.
                </li>
                <li>
                  The key shipped in this site is the public one and is safe to expose; it grants nothing on its own.
                  Secret keys belong only in server-side environment variables, never in the browser.
                </li>
                <li>
                  Password reset by email is not available — no mail service is connected. Reset a password from the
                  Supabase dashboard under Authentication → Users.
                </li>
              </ul>
            </div>
          </Card>
        </section>
      </div>
    </>
  )
}
