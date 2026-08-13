import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { CalendarCheck, CalendarClock, CalendarDays, CalendarX, CheckCircle2, Plus } from 'lucide-react'
import type { Appointment, AppointmentStatus, Lead } from '@/lib/types'
import { db, newId, useCollection } from '@/lib/store/db'
import { SERVICE_OPTIONS } from '@/lib/constants'
import { AppointmentStatusBadge, Card, DemoBadge, EmptyState, KpiCard, PageHeader, Table } from '../components'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'

const TIME_WINDOWS = [
  '8:00–10:00 AM',
  '10:00 AM–12:00 PM',
  '12:00–2:00 PM',
  '1:00–3:00 PM',
  '3:00–5:00 PM',
] as const

/** Format a YYYY-MM-DD (or ISO) date in local time, e.g. "Sat, Aug 15". */
function fmtDay(d: string): string {
  const date = d.includes('T') ? new Date(d) : new Date(`${d}T00:00:00`)
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

const EMPTY_FORM = { leadId: '', service: '', date: '', time: '' }

export default function Appointments() {
  const appointments = useCollection<Appointment>('appointments')
  const leads = useCollection<Lead>('leads')
  const toast = useToast()
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)

  // Local YYYY-MM-DD for "upcoming" comparisons (en-CA formats as ISO date).
  const todayStr = new Date().toLocaleDateString('en-CA')

  const sorted = useMemo(
    () => [...appointments].sort((a, b) => a.requestedDate.localeCompare(b.requestedDate)),
    [appointments],
  )

  const requested = sorted.filter((a) => a.status === 'requested')
  const confirmedUpcoming = sorted.filter((a) => a.status === 'confirmed' && a.requestedDate >= todayStr)
  const completedCount = appointments.filter((a) => a.status === 'completed').length
  const cancelledCount = appointments.filter((a) => a.status === 'cancelled').length

  // Nothing else in the app writes appointments — they are logged here, so the
  // zero-data path has to say that rather than imply requests will show up.
  const hasAppointments = appointments.length > 0
  const hasLeads = leads.length > 0

  function setStatus(appt: Appointment, status: AppointmentStatus) {
    db.upsert<Appointment>('appointments', { ...appt, status })
  }

  function confirmAppt(appt: Appointment) {
    setStatus(appt, 'confirmed')
    toast(`Appointment for ${appt.customerName} confirmed.`)
    toast(
      'Confirmation message queued locally — connect the SMS/email integration in Settings to actually send it.',
      'info',
    )
  }

  function completeAppt(appt: Appointment) {
    setStatus(appt, 'completed')
    toast(`Appointment for ${appt.customerName} marked completed.`)
  }

  function cancelAppt(appt: Appointment) {
    setStatus(appt, 'cancelled')
    toast(`Appointment for ${appt.customerName} cancelled.`, 'info')
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const lead = leads.find((l) => l.id === form.leadId)
    if (!lead || !form.service || !form.date || !form.time) return
    db.upsert<Appointment>('appointments', {
      id: newId('appt'),
      leadId: lead.id,
      customerName: lead.name,
      service: form.service,
      requestedDate: form.date,
      requestedTime: form.time,
      status: 'requested',
    })
    toast(`Appointment request logged for ${lead.name}.`)
    setModalOpen(false)
    setForm(EMPTY_FORM)
  }

  return (
    <>
      <PageHeader
        title="Appointments"
        description="Booking requests logged here from website, phone, and chat enquiries — plus anything a connected calendar/booking integration adds. Confirm requests and keep the schedule current."
        actions={
          <Button variant="secondary" size="sm" onClick={() => setModalOpen(true)}>
            <Plus className="size-4" aria-hidden="true" />
            Log appointment
          </Button>
        }
      />

      {/* Zero appointments: one page-level empty state instead of an all-zero KPI
          row plus two more empty boxes saying the same thing. */}
      {!hasAppointments ? (
        <>
          <EmptyState
            title="No appointments yet"
            hint={
              hasLeads
                ? 'Appointment records are created on this page — use “Log appointment” above to schedule one against an existing lead. Nothing arrives here on its own until a booking/calendar integration is connected in Settings.'
                : 'Appointments are logged here manually against an existing lead, and there are no leads yet. Nothing arrives here on its own until a booking/calendar integration is connected in Settings.'
            }
          />
          {!hasLeads && (
            <p className="mx-auto mt-3 max-w-md text-center text-xs leading-relaxed text-slate-500">
              Create the first lead on the{' '}
              <Link to="/admin/leads" className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800">
                Leads page
              </Link>{' '}
              — or from the website quote form, the Comfort Assistant chat, or “Simulate missed call” on Automations — then log an
              appointment for it.
            </p>
          )}
        </>
      ) : (
        <>
          {/* KPI row */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard label="Requested" value={requested.length} hint="Awaiting confirmation" icon={CalendarClock} tone="flame" />
            <KpiCard label="Confirmed upcoming" value={confirmedUpcoming.length} hint="On the schedule" icon={CalendarCheck} tone="brand" />
            <KpiCard label="Completed" value={completedCount} hint="All time" icon={CheckCircle2} tone="green" />
            <KpiCard label="Cancelled" value={cancelledCount} hint="All time" icon={CalendarX} tone="sky" />
          </div>

          {/* Awaiting confirmation — only shown once there is something to confirm. */}
          {requested.length > 0 && (
            <Card className="mt-6">
              <div className="mb-3 flex items-center gap-2">
                <h2 className="font-display text-base font-bold text-brand-950">Awaiting confirmation</h2>
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700 ring-1 ring-amber-200">
                  {requested.length}
                </span>
              </div>
              <ul className="divide-y divide-slate-100">
                {requested.map((a) => (
                  <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div>
                      <p className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                        {a.customerName}
                        <DemoBadge show={a.demo} />
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {a.service} · {fmtDay(a.requestedDate)} · {a.requestedTime}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="secondary" size="sm" onClick={() => confirmAppt(a)}>
                        Confirm
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => cancelAppt(a)}>
                        Cancel
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {/* All appointments */}
          <div className="mt-6">
            <h2 className="mb-3 font-display text-base font-bold text-brand-950">All appointments</h2>
            <Table head={['Customer', 'Service', 'Requested', 'Status', 'Actions']}>
              {sorted.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-2 font-semibold text-slate-800">
                      {a.customerName}
                      <DemoBadge show={a.demo} />
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{a.service}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {fmtDay(a.requestedDate)} <span className="text-slate-400">·</span> {a.requestedTime}
                  </td>
                  <td className="px-4 py-3">
                    <AppointmentStatusBadge status={a.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {a.status === 'requested' && (
                        <>
                          <Button variant="secondary" size="sm" onClick={() => confirmAppt(a)}>
                            Confirm
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => cancelAppt(a)}>
                            Cancel
                          </Button>
                        </>
                      )}
                      {a.status === 'confirmed' && (
                        <>
                          <Button variant="secondary" size="sm" onClick={() => completeAppt(a)}>
                            Complete
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => cancelAppt(a)}>
                            Cancel
                          </Button>
                        </>
                      )}
                      {(a.status === 'completed' || a.status === 'cancelled') && (
                        <span className="text-xs text-slate-400">No actions</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </Table>
          </div>
        </>
      )}

      {/* Integration note */}
      <Card className="mt-6">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <CalendarDays className="size-5" aria-hidden="true" />
          </span>
          <p className="text-sm leading-relaxed text-slate-600">
            <span className="font-semibold text-slate-800">Calendar sync is an integration point</span> — booking requests
            are collected here; two-way calendar sync (Google/Outlook) can be connected in Settings.
          </p>
        </div>
      </Card>

      {/* Log appointment modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Log appointment" placement="center">
        {!hasLeads ? (
          /* The Lead picker would be empty — point at the page that creates one instead of a dead-end form. */
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-slate-600">
              An appointment is logged against an existing lead, and there are no leads yet. Add one on the{' '}
              <Link to="/admin/leads" className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800">
                Leads page
              </Link>{' '}
              — or let the website quote form, the Comfort Assistant chat, or “Simulate missed call” on Automations create the
              first one — then come back here.
            </p>
            <div className="flex justify-end pt-1">
              <Button variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
                Got it
              </Button>
            </div>
          </div>
        ) : (
          <form className="space-y-4" onSubmit={handleSubmit}>
            <Select
              label="Lead"
              required
              placeholder="Select a lead…"
              options={leads.map((l) => ({ value: l.id, label: `${l.name} — ${l.service}` }))}
              value={form.leadId}
              onChange={(e) => {
                const leadId = e.target.value
                const lead = leads.find((l) => l.id === leadId)
                setForm((f) => ({ ...f, leadId, service: lead ? lead.service : f.service }))
              }}
            />
            <Select
              label="Service"
              required
              placeholder="Select a service…"
              options={SERVICE_OPTIONS}
              value={form.service}
              onChange={(e) => setForm((f) => ({ ...f, service: e.target.value }))}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Date"
                type="date"
                required
                min={todayStr}
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              />
              <Select
                label="Time window"
                required
                placeholder="Select a window…"
                options={[...TIME_WINDOWS]}
                value={form.time}
                onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
              />
            </div>
            <p className="rounded-xl bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-500">
              Logged appointments start as <span className="font-semibold">requested</span>. Confirm them from this page —
              customer notifications require the SMS/email integration configured in Settings.
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="secondary" size="sm">
                Log appointment
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  )
}
