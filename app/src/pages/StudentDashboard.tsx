import { useMemo, useState } from 'react'
import { ArrowRight, CheckCircle2, ClipboardList, Clock3, Search, Sparkles } from 'lucide-react'
import { ComplaintListItem } from '@/components/ComplaintListItem'
import { calculateSummary, filterComplaints } from '@/lib/complaint-utils'
import type { Complaint, Status, User } from '@/types'

interface StudentDashboardProps {
  user: User
  complaints: Complaint[]
  onNew: () => void
  onOpen: (complaint: Complaint) => void
}

export default function StudentDashboard({ user, complaints, onNew, onOpen }: StudentDashboardProps) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<Status | 'All'>('All')
  const summary = calculateSummary(complaints)
  const filtered = useMemo(() => filterComplaints(complaints, query, status), [complaints, query, status])
  const firstName = user.name.split(' ')[0]
  const today = new Intl.DateTimeFormat('en-PK', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

  return (
    <div className="page-enter">
      <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-sm text-stone-400">{today}</p>
          <h1 className="page-title">Assalam-o-alaikum, {firstName}.</h1>
          <p className="page-subtitle">Here’s what’s happening with your campus requests.</p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/[0.07] px-3 py-2 text-xs text-stone-400"><span className="size-1.5 rounded-full bg-mint" /> Student portal</span>
      </header>

      <section className="hero-panel relative mb-8 overflow-hidden rounded-[28px] border border-mint/[0.18] bg-mint/[0.055] px-6 py-8 sm:px-9 sm:py-10">
        <img src="/images/campus-about.jpg" alt="Aerial view of COMSATS University Islamabad, Sahiwal Campus" className="absolute inset-0 size-full object-cover object-center" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,13,27,0.99)_0%,rgba(7,13,27,0.94)_45%,rgba(7,13,27,0.38)_100%)]" aria-hidden="true" />
        <div className="hero-grid absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="absolute -right-16 -top-24 size-72 rounded-full border border-mint/10" aria-hidden="true" />
        <div className="absolute -right-4 -top-12 size-48 rounded-full border border-mint/10" aria-hidden="true" />
        <div className="relative max-w-xl">
          <div className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-mint"><Sparkles className="size-4" /> A better campus starts here</div>
          <h2 className="font-display text-3xl font-medium leading-tight tracking-[-0.045em] text-stone-50 sm:text-4xl">See a problem?<br />Let’s get it sorted.</h2>
          <p className="mt-4 max-w-md text-sm leading-6 text-stone-400 sm:text-base sm:leading-7">Tell us what’s wrong and where it is. The campus team will take it from there.</p>
          <button type="button" onClick={onNew} className="primary-button mt-7">Submit a complaint <ArrowRight className="size-4" /></button>
        </div>
      </section>

      <section aria-label="Your complaint summary" className="mb-9 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: 'Total complaints', value: summary.total, icon: ClipboardList, color: 'text-stone-200' },
          { label: 'Awaiting review', value: summary.submitted, icon: Clock3, color: 'text-amber-200' },
          { label: 'Being resolved', value: summary.inProgress, icon: Sparkles, color: 'text-sky-200' },
          { label: 'Resolved', value: summary.resolved, icon: CheckCircle2, color: 'text-mint' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="metric-card">
            <div className="flex items-center justify-between"><p className="text-xs font-medium text-stone-400 sm:text-sm">{label}</p><Icon className={`size-4 ${color}`} /></div>
            <p className={`mt-4 font-display text-3xl font-medium tracking-[-0.05em] ${color}`}>{String(value).padStart(2, '0')}</p>
          </div>
        ))}
      </section>

      <section className="rounded-3xl border border-white/[0.07] bg-panel">
        <div className="flex flex-col gap-5 border-b border-white/[0.07] p-5 sm:p-6 xl:flex-row xl:items-center xl:justify-between">
          <div><h2 className="section-title text-base">Your complaints</h2><p className="mt-1 text-xs text-stone-400">Track progress and view status updates</p></div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative block sm:w-64">
              <span className="sr-only">Search your complaints</span>
              <Search className="pointer-events-none absolute left-3.5 top-3.5 size-4 text-stone-400" />
              <input className="form-input min-h-11 py-2 pl-10 text-sm" placeholder="Search complaints" value={query} onChange={(event) => setQuery(event.target.value)} />
            </label>
            <label>
              <span className="sr-only">Filter by status</span>
              <select className="form-input min-h-11 w-full py-2 text-sm sm:w-40" value={status} onChange={(event) => setStatus(event.target.value as Status | 'All')}>
                <option value="All">All statuses</option><option>Submitted</option><option>In Progress</option><option>Resolved</option><option>Rejected</option>
              </select>
            </label>
          </div>
        </div>
        <div className="px-4 sm:px-5">
          {filtered.length > 0 ? filtered.map((complaint) => <ComplaintListItem key={complaint.id} complaint={complaint} onOpen={() => onOpen(complaint)} />) : (
            <div className="empty-state"><Search className="size-6 text-stone-400" /><h3>No matching complaints</h3><p>Try another search or change the selected status.</p><button type="button" className="secondary-button mt-4" onClick={() => { setQuery(''); setStatus('All') }}>Clear filters</button></div>
          )}
        </div>
      </section>
    </div>
  )
}
