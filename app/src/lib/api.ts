import type { ActivityLog, Complaint, ComplaintDraft, DatabaseExport, Status, User } from '@/types'

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...options,
    credentials: 'same-origin',
    headers: options?.body ? { 'Content-Type': 'application/json', ...options.headers } : options?.headers,
  })
  const data = await response.json() as T & { error?: string }
  if (!response.ok) throw new ApiError(data.error || 'The server request failed.', response.status)
  return data
}

export async function getSession(): Promise<User | null> {
  try {
    const data = await apiFetch<{ user: User }>('/me')
    return data.user
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null
    throw error
  }
}

export async function authenticateUser(username: string, password: string): Promise<User | null> {
  try {
    const data = await apiFetch<{ user: User }>('/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    })
    return data.user
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null
    throw error
  }
}

export async function logoutUser() {
  await apiFetch<{ success: boolean }>('/logout', { method: 'POST' })
}

export async function getBootstrap() {
  return apiFetch<{ user: User; complaints: Complaint[]; activityLogs: ActivityLog[] }>('/bootstrap')
}

export async function createComplaint(draft: ComplaintDraft) {
  const data = await apiFetch<{ complaint: Complaint }>('/complaints', {
    method: 'POST',
    body: JSON.stringify(draft),
  })
  return data.complaint
}

export async function updateComplaintStatus(id: string, status: Status, note: string) {
  const data = await apiFetch<{ complaint: Complaint }>(`/complaints?id=${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status, note }),
  })
  return data.complaint
}

export async function createDatabaseExport() {
  return apiFetch<DatabaseExport>('/export')
}
