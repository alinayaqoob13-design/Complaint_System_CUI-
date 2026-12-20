import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, FileText, MapPin, ShieldCheck } from 'lucide-react'
import { CATEGORIES, validateComplaint } from '@/lib/complaint-utils'
import type { Complaint, ComplaintDraft, Priority } from '@/types'

interface NewComplaintProps {
  onSubmit: (draft: ComplaintDraft) => Promise<Complaint>
  onCancel: () => void
}

const initialDraft: ComplaintDraft = { title: '', category: '', location: '', description: '', priority: 'Medium' }

export default function NewComplaint({ onSubmit, onCancel }: NewComplaintProps) {
  const [draft, setDraft] = useState<ComplaintDraft>(initialDraft)
  const [errors, setErrors] = useState<Partial<Record<keyof ComplaintDraft, string>>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  function update<K extends keyof ComplaintDraft>(key: K, value: ComplaintDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors = validateComplaint(draft)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      document.getElementById(`complaint-${Object.keys(nextErrors)[0]}`)?.focus()
      return
    }
    setSubmitting(true)
    setSubmitError('')
    try {
      await onSubmit(draft)
      setDraft(initialDraft)
    } catch {
      setSubmitError('The complaint could not be saved. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page-enter">
      <button type="button" onClick={onCancel} className="mb-7 inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm text-stone-400 transition-colors hover:text-mint"><ArrowLeft className="size-4" /> Back to my complaints</button>
      <header className="mb-8">
        <p className="mb-2 text-sm font-medium text-mint">New campus request</p>
        <h1 className="page-title">Tell us what needs attention.</h1>
        <p className="page-subtitle">A few clear details will help the maintenance team respond faster.</p>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(260px,0.65fr)]">
        <form onSubmit={handleSubmit} noValidate className="rounded-3xl border border-white/[0.07] bg-panel p-5 sm:p-8">
          <div className="space-y-6">
            <label className="block">
              <span className="form-label">Complaint title <span className="text-mint">*</span></span>
              <input id="complaint-title" className="form-input" value={draft.title} onChange={(event) => update('title', event.target.value)} placeholder="e.g. Projector is not working" maxLength={80} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'title-error' : undefined} />
              {errors.title && <span id="title-error" className="field-error">{errors.title}</span>}
            </label>

            <div className="grid gap-6 sm:grid-cols-2">
              <label className="block">
                <span className="form-label">Category <span className="text-mint">*</span></span>
                <select id="complaint-category" className="form-input" value={draft.category} onChange={(event) => update('category', event.target.value as ComplaintDraft['category'])} aria-invalid={Boolean(errors.category)} aria-describedby={errors.category ? 'category-error' : undefined}>
                  <option value="" disabled>Select a category</option>
                  {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
                </select>
                {errors.category && <span id="category-error" className="field-error">{errors.category}</span>}
              </label>
              <label className="block">
                <span className="form-label">Priority</span>
                <select className="form-input" value={draft.priority} onChange={(event) => update('priority', event.target.value as Priority)}>
                  <option>Low</option><option>Medium</option><option>High</option>
                </select>
              </label>
            </div>

            <label className="block">
              <span className="form-label">Exact location <span className="text-mint">*</span></span>
              <span className="relative block"><MapPin className="pointer-events-none absolute left-4 top-4 size-4 text-stone-400" /><input id="complaint-location" className="form-input pl-11" value={draft.location} onChange={(event) => update('location', event.target.value)} placeholder="Building, room number, or lab" maxLength={100} aria-invalid={Boolean(errors.location)} aria-describedby={errors.location ? 'location-error' : undefined} /></span>
              {errors.location && <span id="location-error" className="field-error">{errors.location}</span>}
            </label>

            <label className="block">
              <span className="flex items-center justify-between"><span className="form-label">Issue description <span className="text-mint">*</span></span><span className="text-xs text-stone-400">{draft.description.length}/600</span></span>
              <textarea id="complaint-description" className="form-input min-h-36 resize-y py-3.5 leading-6" value={draft.description} onChange={(event) => update('description', event.target.value)} placeholder="Describe the issue, when you noticed it, and how it affects your work…" maxLength={600} aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? 'description-error' : undefined} />
              {errors.description && <span id="description-error" className="field-error">{errors.description}</span>}
            </label>
          </div>

          {submitError && <div role="alert" className="mt-5 rounded-xl border border-rose-300/20 bg-rose-300/[0.07] p-4 text-sm text-rose-200">{submitError}</div>}
          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-white/[0.07] pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-xs text-stone-400"><ShieldCheck className="size-4" /> Visible only to you and campus administration</p>
            <button type="submit" className="primary-button shrink-0" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit complaint'}{!submitting && <ArrowRight className="size-4" />}</button>
          </div>
        </form>

        <aside className="overflow-hidden rounded-3xl border border-white/[0.07] bg-panel p-6 sm:p-7 xl:sticky xl:top-8">
          <div className="relative -mx-6 -mt-6 mb-6 h-36 overflow-hidden sm:-mx-7 sm:-mt-7">
            <img src="/images/campus-vertical.png" alt="COMSATS Sahiwal Campus" className="size-full object-cover object-[center_35%]" />
            <div className="absolute inset-0 bg-gradient-to-t from-panel via-panel/25 to-transparent" aria-hidden="true" />
            <p className="absolute bottom-3 left-6 text-xs font-semibold uppercase tracking-[0.16em] text-sky-100">CUI Sahiwal · Campus services</p>
          </div>
          <span className="grid size-11 place-items-center rounded-2xl bg-mint/10 text-mint"><FileText className="size-5" /></span>
          <h2 className="mt-5 font-display text-lg font-medium tracking-[-0.03em] text-stone-200">What happens next?</h2>
          <p className="mt-2 text-sm leading-6 text-stone-400">You can follow every update from your complaints dashboard.</p>
          <div className="mt-7 space-y-6">
            {[
              ['Complaint received', 'You’ll get a unique complaint ID for tracking.'],
              ['Admin review', 'The campus team reviews and assigns the work.'],
              ['Resolution update', 'The final outcome appears in your status history.'],
            ].map(([title, text], index) => (
              <div key={title} className="flex gap-3"><span className="grid size-6 shrink-0 place-items-center rounded-full border border-mint/20 bg-mint/[0.06] text-xs font-semibold text-mint">{index + 1}</span><div><h3 className="text-sm font-semibold text-stone-300">{title}</h3><p className="mt-1 text-xs leading-5 text-stone-400">{text}</p></div></div>
            ))}
          </div>
          <div className="mt-8 flex gap-3 border-t border-white/[0.07] pt-6"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-mint" /><p className="text-xs leading-5 text-stone-400"><strong className="font-semibold text-stone-300">Helpful tip:</strong> Include the room number and specific equipment to avoid follow-up delays.</p></div>
        </aside>
      </div>
    </div>
  )
}
