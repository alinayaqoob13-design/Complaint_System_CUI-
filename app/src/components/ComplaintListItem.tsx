import { Armchair, ArrowUpRight, FlaskConical, Lightbulb, Monitor, Wifi } from 'lucide-react'
import { StatusBadge } from '@/components/StatusBadge'
import { formatDate } from '@/lib/complaint-utils'
import type { Category, Complaint } from '@/types'

const categoryIcons = {
  Classroom: Monitor,
  Laboratory: FlaskConical,
  Furniture: Armchair,
  Electricity: Lightbulb,
  Internet: Wifi,
} satisfies Record<Category, typeof Monitor>

export function ComplaintListItem({ complaint, admin = false, onOpen }: { complaint: Complaint; admin?: boolean; onOpen: () => void }) {
  const Icon = categoryIcons[complaint.category]
  return (
    <article className="group flex flex-col gap-5 border-b border-white/[0.07] px-1 py-6 last:border-b-0 sm:flex-row sm:items-center sm:gap-6 sm:px-4">
      <div className="flex min-w-0 flex-1 items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-white/[0.07] bg-elevated text-stone-400 transition-colors group-hover:border-mint/20 group-hover:text-mint">
          <Icon className="size-5" strokeWidth={1.7} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-400">
            <span className="font-mono font-medium text-stone-400">{complaint.id}</span>
            <span>{formatDate(complaint.createdAt)}</span>
            {admin && <span className="text-stone-400">{complaint.studentName}</span>}
          </div>
          <h3 className="font-display text-base font-medium leading-6 tracking-[-0.02em] text-stone-200">{complaint.title}</h3>
          <p className="mt-2 text-sm text-stone-400">{complaint.category}<span className="mx-2 text-stone-700">·</span>{complaint.location}</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 pl-[60px] sm:justify-end sm:pl-0">
        <StatusBadge status={complaint.status} compact />
        <button type="button" onClick={onOpen} className="secondary-button min-h-11 gap-2 px-3 text-xs">
          {admin ? 'Review' : 'Details'}<ArrowUpRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </article>
  )
}
