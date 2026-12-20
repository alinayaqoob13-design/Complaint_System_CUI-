import { CircleCheck, CircleDashed, CircleX, LoaderCircle } from 'lucide-react'
import type { Status } from '@/types'
import { cn } from '@/lib/utils'

const statusStyles: Record<Status, string> = {
  Submitted: 'border-amber-300/20 bg-amber-300/10 text-amber-200',
  'In Progress': 'border-sky-300/20 bg-sky-300/10 text-sky-200',
  Resolved: 'border-emerald-300/20 bg-emerald-300/10 text-emerald-200',
  Rejected: 'border-rose-300/20 bg-rose-300/10 text-rose-200',
}

const icons = {
  Submitted: CircleDashed,
  'In Progress': LoaderCircle,
  Resolved: CircleCheck,
  Rejected: CircleX,
}

export function StatusBadge({ status, compact = false }: { status: Status; compact?: boolean }) {
  const Icon = icons[status]
  return (
    <span className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold leading-none', statusStyles[status], compact && 'px-2.5 py-1')}>
      <Icon className="size-3.5" aria-hidden="true" />
      {status}
    </span>
  )
}
