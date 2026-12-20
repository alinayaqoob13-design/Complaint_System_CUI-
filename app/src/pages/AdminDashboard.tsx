import { useMemo, useState } from 'react'
import { Activity, CheckCircle2, Inbox, Search, ShieldCheck } from 'lucide-react'
import { ComplaintListItem } from '@/components/ComplaintListItem'
import { calculateSummary, CATEGORIES, filterComplaints, STATUSES } from '@/lib/complaint-utils'
import type { Complaint, Status } from '@/types'

interface AdminDashboardProps {
  complaints: Complaint[]
  onOpen: (complaint: Complaint) => void
}

export default function AdminDashboard({ complaints, onOpen }: AdminDashboardProps) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<Status | 'All'>('All')
  const [category, setCategory] = useState('All')
  const summary = calculateSummary(complaints)
  const filtered = useMemo(() => filterComplaints(complaints, query, status, category), [complaints, query, status, category])

  return (
    <div className="page-enter">
      <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-sm font-medium text-mint">Administration workspace</p>
          <h1 className="page-title">Complaint inbox</h1>
          <p className="page-subtitle">Review campus issues and keep every request moving.</p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/[0.07] px-3 py-2 text-xs text-stone-400"><ShieldCheck className="size-4 text-mint" /> Administrator access</span>
      </header>

      <section className="mb-7 grid overflow-hidden rounded-3xl border border-white/[0.07] bg-panel sm:grid-cols-3" aria-label="Inbox overview">
        {[
          { label: 'Needs review', value: summary.submitted, detail: 'New submissions', icon: Inbox, color: 'text-amber-200' },
          { label: 'Work in progress', value: summary.inProgress, detail: 'Active maintenance', icon: Activity, color: 'text-sky-200' },
          { label: 'Resolved', value: summary.resolved, detail: 'Completed requests', icon: CheckCircle2, color: 'text-mint' },
        ].map(({ label, value, detail, icon: Icon, color }, index) => (
          <div key={label} className={`flex items-center gap-4 p-5 sm:p-6 ${index > 0 ? 'border-t border-white/[0.07] sm:border-l sm:border-t-0' : ''}`}>
            <span className={`grid size-11 shrink-0 place-items-center rounded-2xl bg-elevated ${color}`}><Icon className="size-5" /></span>
            <div><div className="flex items-baseline gap-2"><p className={`font-display text-2xl font-medium ${color}`}>{String(value).padStart(2, '0')}</p><p className="text-sm font-semibold text-stone-300">{label}</p></div><p className="mt-1 text-xs text-stone-400">{detail}</p></div>
          </div>
        ))}
      </section>

      <section className="rounded-3xl border border-white/[0.07] bg-panel">
        <div className="border-b border-white/[0.07] p-5 sm:p-6">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div><h2 className="section-title text-base">All campus complaints</h2><p className="mt-1 text-xs text-stone-400">Showing {filtered.length} of {complaints.length} total records</p></div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1fr)_150px_160px]">
              <label className="relative block sm:col-span-2 xl:col-span-1">
                <span className="sr-only">Search all complaints</span><Search className="pointer-events-none absolute left-3.5 top-3.5 size-4 text-stone-400" />
                <input className="form-input min-h-11 py-2 pl-10 text-sm" placeholder="ID, student, issue or location" value={query} onChange={(event) => setQuery(event.target.value)} />
              </label>
              <label><span className="sr-only">Filter by category</span><select className="form-input min-h-11 w-full py-2 text-sm" value={category} onChange={(event) => setCategory(event.target.value)}><option value="All">All categories</option>{CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select></label>
              <label><span className="sr-only">Filter by status</span><select className="form-input min-h-11 w-full py-2 text-sm" value={status} onChange={(event) => setStatus(event.target.value as Status | 'All')}><option value="All">All statuses</option>{STATUSES.map((item) => <option key={item}>{item}</option>)}</select></label>
            </div>
          </div>
        </div>
        <div className="px-4 sm:px-5">
          {filtered.length > 0 ? filtered.map((complaint) => <ComplaintListItem key={complaint.id} complaint={complaint} admin onOpen={() => onOpen(complaint)} />) : (
            <div className="empty-state"><Search className="size-6 text-stone-400" /><h3>No complaints found</h3><p>No records match the current search and filters.</p><button type="button" className="secondary-button mt-4" onClick={() => { setQuery(''); setStatus('All'); setCategory('All') }}>Clear all filters</button></div>
          )}
        </div>
      </section>
    </div>
  )
}
