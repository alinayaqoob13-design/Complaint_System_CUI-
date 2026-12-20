import { useEffect, useState, type FormEvent } from 'react'
import { CalendarDays, MapPin, MessageSquareText, UserRound } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { StatusBadge } from '@/components/StatusBadge'
import { formatDate, STATUSES } from '@/lib/complaint-utils'
import type { ActivityLog, Complaint, Status, User } from '@/types'

interface ComplaintDetailsProps {
  complaint: Complaint | null
  activities: ActivityLog[]
  user: User
  onClose: () => void
  onUpdate: (id: string, status: Status, note: string) => Promise<void>
}

export function ComplaintDetails({ complaint, activities, user, onClose, onUpdate }: ComplaintDetailsProps) {
  const [status, setStatus] = useState<Status>('Submitted')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (complaint) {
      setStatus(complaint.status)
      setNote('')
    }
  }, [complaint])

  if (!complaint) return null
  const timeline = activities
    .filter((item) => item.complaintId === complaint.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))

  async function handleUpdate(event: FormEvent) {
    event.preventDefault()
    if (!complaint) return
    setSaving(true)
    try {
      await onUpdate(complaint.id, status, note)
      setNote('')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={Boolean(complaint)} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-3xl border-white/10 bg-panel p-0 text-stone-100 shadow-2xl sm:max-w-2xl">
        <DialogHeader className="border-b border-white/[0.07] p-6 pr-14 text-left sm:p-7 sm:pr-14">
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs font-medium text-mint">{complaint.id}</span>
            <StatusBadge status={complaint.status} compact />
          </div>
          <DialogTitle className="font-display text-2xl font-medium leading-8 tracking-[-0.035em] text-stone-50">{complaint.title}</DialogTitle>
          <DialogDescription className="text-sm leading-6 text-stone-400">Complaint details and complete status history</DialogDescription>
        </DialogHeader>

        <div className="space-y-7 p-6 sm:p-7">
          <div className="grid gap-4 rounded-2xl bg-ink/60 p-5 text-sm sm:grid-cols-2">
            <div className="flex items-start gap-3"><UserRound className="mt-0.5 size-4 text-stone-400" /><div><p className="text-xs text-stone-400">Submitted by</p><p className="mt-1 text-stone-300">{complaint.studentName}</p><p className="mt-0.5 text-xs text-stone-400">{complaint.registrationNo}</p></div></div>
            <div className="flex items-start gap-3"><CalendarDays className="mt-0.5 size-4 text-stone-400" /><div><p className="text-xs text-stone-400">Date submitted</p><p className="mt-1 text-stone-300">{formatDate(complaint.createdAt, true)}</p></div></div>
            <div className="flex items-start gap-3"><MapPin className="mt-0.5 size-4 text-stone-400" /><div><p className="text-xs text-stone-400">Location</p><p className="mt-1 text-stone-300">{complaint.location}</p></div></div>
            <div><p className="text-xs text-stone-400">Category & priority</p><p className="mt-1 text-stone-300">{complaint.category} <span className="mx-1 text-stone-700">·</span> {complaint.priority} priority</p></div>
          </div>

          <section>
            <h3 className="section-title flex items-center gap-2"><MessageSquareText className="size-4 text-mint" /> Issue description</h3>
            <p className="mt-3 text-sm leading-7 text-stone-400">{complaint.description}</p>
          </section>

          <section>
            <h3 className="section-title">Status history</h3>
            <div className="mt-5 space-y-0">
              {timeline.map((item, index) => (
                <div key={item.id} className="relative flex gap-4 pb-6 last:pb-0">
                  {index < timeline.length - 1 && <span className="absolute left-[5px] top-4 h-full w-px bg-white/10" />}
                  <span className="relative mt-1.5 size-[11px] shrink-0 rounded-full border-2 border-panel bg-mint" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-stone-300">{item.status}</p>
                      <time className="text-xs text-stone-400">{formatDate(item.createdAt, true)}</time>
                    </div>
                    <p className="mt-1.5 text-sm leading-6 text-stone-400">{item.note}</p>
                    <p className="mt-1 text-xs text-stone-400">Updated by {item.actorName}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {user.role === 'admin' && (
            <form onSubmit={handleUpdate} className="rounded-2xl border border-mint/15 bg-mint/[0.035] p-5">
              <h3 className="section-title text-mint">Update complaint</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-[0.7fr_1.3fr]">
                <label>
                  <span className="form-label">Status</span>
                  <select className="form-input" value={status} onChange={(event) => setStatus(event.target.value as Status)}>
                    {STATUSES.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </label>
                <label>
                  <span className="form-label">Progress note <span className="font-normal text-stone-400">(optional)</span></span>
                  <input className="form-input" value={note} onChange={(event) => setNote(event.target.value)} placeholder="e.g. Technician assigned" maxLength={160} />
                </label>
              </div>
              <button type="submit" disabled={saving || (status === complaint.status && !note.trim())} className="primary-button mt-5 w-full sm:w-auto">
                {saving ? 'Saving update…' : 'Save status update'}
              </button>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
