import { BarChart3, CheckCircle2, Download, FileJson, Gauge, Inbox, TrendingUp } from 'lucide-react'
import { StatusBadge } from '@/components/StatusBadge'
import { calculateSummary, CATEGORIES, formatDate } from '@/lib/complaint-utils'
import type { Complaint } from '@/types'

interface ReportsProps {
  complaints: Complaint[]
  onExportCsv: () => void
  onExportJson: () => void
}

export default function Reports({ complaints, onExportCsv, onExportJson }: ReportsProps) {
  const summary = calculateSummary(complaints)
  const resolutionRate = summary.total ? Math.round((summary.resolved / summary.total) * 100) : 0
  const activeRate = summary.total ? Math.round(((summary.submitted + summary.inProgress) / summary.total) * 100) : 0
  const donutStyle = {
    background: summary.total
      ? `conic-gradient(#86eab7 0 ${resolutionRate}%, #7dd3fc ${resolutionRate}% ${resolutionRate + Math.round((summary.inProgress / summary.total) * 100)}%, #fbbf24 ${resolutionRate + Math.round((summary.inProgress / summary.total) * 100)}% ${100 - Math.round((summary.rejected / summary.total) * 100)}%, #fb7185 ${100 - Math.round((summary.rejected / summary.total) * 100)}% 100%)`
      : '#242a27',
  }

  return (
    <div className="page-enter">
      <header className="mb-8 flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
        <div>
          <p className="mb-2 text-sm font-medium text-mint">Operational overview</p>
          <h1 className="page-title">Complaint summary</h1>
          <p className="page-subtitle">A simple, live snapshot of campus maintenance performance.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={onExportJson} className="secondary-button"><FileJson className="size-4" /> Export database</button>
          <button type="button" onClick={onExportCsv} className="primary-button"><Download className="size-4" /> Export CSV</button>
        </div>
      </header>

      <section className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4" aria-label="Complaint metrics">
        {[
          { label: 'Total complaints', value: summary.total, note: 'All time', icon: Inbox, color: 'text-stone-100' },
          { label: 'Active requests', value: summary.submitted + summary.inProgress, note: `${activeRate}% of total`, icon: TrendingUp, color: 'text-amber-200' },
          { label: 'Resolved', value: summary.resolved, note: 'Successfully closed', icon: CheckCircle2, color: 'text-mint' },
          { label: 'Resolution rate', value: `${resolutionRate}%`, note: 'Of all complaints', icon: Gauge, color: 'text-sky-200' },
        ].map(({ label, value, note, icon: Icon, color }) => (
          <div key={label} className="metric-card min-h-36">
            <div className="flex items-center justify-between"><p className="text-xs font-medium text-stone-400 sm:text-sm">{label}</p><Icon className={`size-4 ${color}`} /></div>
            <p className={`mt-4 font-display text-3xl font-medium tracking-[-0.05em] ${color}`}>{value}</p><p className="mt-1 text-xs text-stone-400">{note}</p>
          </div>
        ))}
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <section className="rounded-3xl border border-white/[0.07] bg-panel p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4"><div><h2 className="section-title text-base">Complaints by category</h2><p className="mt-1 text-xs text-stone-400">Where maintenance attention is needed</p></div><BarChart3 className="size-5 text-stone-400" /></div>
          <div className="mt-8 space-y-6">
            {CATEGORIES.map((category) => {
              const count = complaints.filter((item) => item.category === category).length
              const percentage = summary.total ? Math.round((count / summary.total) * 100) : 0
              return (
                <div key={category}>
                  <div className="mb-2.5 flex items-center justify-between gap-4 text-sm"><span className="text-stone-400">{category}</span><span className="font-mono text-xs text-stone-400">{count} · {percentage}%</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-elevated"><div className="h-full rounded-full bg-mint transition-[width] duration-200" style={{ width: `${percentage}%` }} /></div>
                </div>
              )
            })}
          </div>
          <p className="mt-8 border-t border-white/[0.07] pt-5 text-xs leading-5 text-stone-400">Category percentages are calculated from all complaint records in the XAMPP MySQL database.</p>
        </section>

        <section className="rounded-3xl border border-white/[0.07] bg-panel p-6 sm:p-7">
          <h2 className="section-title text-base">Status distribution</h2><p className="mt-1 text-xs text-stone-400">Current request lifecycle</p>
          <div className="my-8 grid place-items-center">
            <div className="relative grid size-44 place-items-center rounded-full" style={donutStyle} role="img" aria-label={`${resolutionRate}% of complaints resolved`}>
              <div className="grid size-32 place-items-center rounded-full bg-panel text-center"><div><p className="font-display text-3xl font-medium tracking-[-0.05em] text-stone-100">{resolutionRate}%</p><p className="mt-1 text-xs text-stone-400">resolved</p></div></div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            {[
              ['Submitted', summary.submitted, 'bg-amber-300'], ['In Progress', summary.inProgress, 'bg-sky-300'],
              ['Resolved', summary.resolved, 'bg-mint'], ['Rejected', summary.rejected, 'bg-rose-400'],
            ].map(([label, value, color]) => <div key={String(label)} className="flex items-center gap-2"><span className={`size-2 rounded-full ${color}`} /><span className="text-xs text-stone-400">{label}</span><span className="ml-auto font-mono text-xs text-stone-300">{value}</span></div>)}
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-3xl border border-white/[0.07] bg-panel p-6 sm:p-7">
        <div><h2 className="section-title text-base">Recently updated complaints</h2><p className="mt-1 text-xs text-stone-400">Latest activity across campus</p></div>
        <div className="mt-5 divide-y divide-white/[0.07]">
          {complaints.slice(0, 4).map((complaint) => (
            <div key={complaint.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-stone-300">{complaint.title}</p><p className="mt-1 font-mono text-xs text-stone-400">{complaint.id} · {formatDate(complaint.updatedAt)}</p></div>
              <StatusBadge status={complaint.status} compact />
            </div>
          ))}
        </div>
      </section>
      <p className="mt-6 text-right text-xs text-stone-400">Report generated {formatDate(new Date().toISOString(), true)} · XAMPP MySQL · campuscare</p>
    </div>
  )
}
