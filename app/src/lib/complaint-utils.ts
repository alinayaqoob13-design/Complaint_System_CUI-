import type { Complaint, ComplaintDraft, Status } from '@/types'

export const CATEGORIES = ['Classroom', 'Laboratory', 'Furniture', 'Electricity', 'Internet'] as const
export const STATUSES: Status[] = ['Submitted', 'In Progress', 'Resolved', 'Rejected']

export function validateComplaint(draft: ComplaintDraft) {
  const errors: Partial<Record<keyof ComplaintDraft, string>> = {}

  if (draft.title.trim().length < 5) errors.title = 'Please enter at least 5 characters.'
  if (!draft.category) errors.category = 'Please select a complaint category.'
  if (draft.location.trim().length < 3) errors.location = 'Please enter a specific location.'
  if (draft.description.trim().length < 20) errors.description = 'Please describe the issue in at least 20 characters.'

  return errors
}

export function calculateSummary(complaints: Complaint[]) {
  return {
    total: complaints.length,
    submitted: complaints.filter((item) => item.status === 'Submitted').length,
    inProgress: complaints.filter((item) => item.status === 'In Progress').length,
    resolved: complaints.filter((item) => item.status === 'Resolved').length,
    rejected: complaints.filter((item) => item.status === 'Rejected').length,
  }
}

export function filterComplaints(
  complaints: Complaint[],
  query: string,
  status: Status | 'All',
  category = 'All',
) {
  const normalizedQuery = query.trim().toLowerCase()

  return complaints.filter((complaint) => {
    const matchesQuery = !normalizedQuery || [
      complaint.id,
      complaint.title,
      complaint.studentName,
      complaint.registrationNo,
      complaint.location,
      complaint.category,
    ].some((value) => value.toLowerCase().includes(normalizedQuery))

    return matchesQuery && (status === 'All' || complaint.status === status) &&
      (category === 'All' || complaint.category === category)
  })
}

function csvCell(value: string | number) {
  return `"${String(value).replaceAll('"', '""')}"`
}

export function complaintsToCsv(complaints: Complaint[]) {
  const headers = ['Complaint ID', 'Student', 'Registration No', 'Title', 'Category', 'Location', 'Priority', 'Status', 'Created At', 'Updated At']
  const rows = complaints.map((item) => [
    item.id, item.studentName, item.registrationNo, item.title, item.category,
    item.location, item.priority, item.status, item.createdAt, item.updatedAt,
  ])

  return [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')
}

export function formatDate(date: string, includeTime = false) {
  return new Intl.DateTimeFormat('en-PK', {
    day: '2-digit', month: 'short', year: 'numeric',
    ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(new Date(date))
}

export function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
